// Cuts the person out of a photo with macOS's on-device subject lifting (Vision)
// and writes a PNG with a transparent background. Used by tools/photo-cutout.sh
// when rembg is not installed. Needs macOS 14 or later.
//
//   swift tools/lift-subject.swift input.jpg output.png
//
// Edge clean-up ("defringe"): soft edge pixels of a photo shot on a light wall still
// carry some of the wall's colour, which shows as a pale halo on a dark page. Their
// colour is replaced with colour pulled outward from the subject's solid interior,
// and the mask is tightened by one pixel.

import CoreImage
import CoreImage.CIFilterBuiltins
import Foundation
import Vision

func fail(_ message: String, _ code: Int32) -> Never {
    FileHandle.standardError.write((message + "\n").data(using: .utf8)!)
    exit(code)
}

let args = CommandLine.arguments
guard args.count == 3 else { fail("usage: swift lift-subject.swift input output.png", 64) }

guard let photo = CIImage(contentsOf: URL(fileURLWithPath: args[1]), options: [.applyOrientationProperty: true]) else {
    fail("cannot read \(args[1])", 66)
}

let request = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(ciImage: photo)
let maskBuffer: CVPixelBuffer
do {
    try handler.perform([request])
    guard let result = request.results?.first, !result.allInstances.isEmpty else { fail("no subject found", 65) }
    maskBuffer = try result.generateScaledMaskForImage(forInstances: result.allInstances, from: handler)
} catch {
    fail("vision failed: \(error)", 70)
}

let extent = photo.extent
let clear = CIImage(color: .clear).cropped(to: extent)
// Vision fades its mask over the last few pixels wherever the subject meets the frame
// (e.g. shoulders cut off by the bottom edge). Repeat the mask from 4 px inside the
// frame out to the edges, so a subject that touches the frame stays solid there.
let mask = CIImage(cvPixelBuffer: maskBuffer)
    .cropped(to: extent.insetBy(dx: 4, dy: 4))
    .clampedToExtent()
    .cropped(to: extent)

// 1. Tighten the mask by one pixel.
let choke = CIFilter.morphologyMinimum()
choke.inputImage = mask.clampedToExtent()
choke.radius = 1
let alpha = choke.outputImage!.cropped(to: extent)

// 2. Solid interior only: mask ~ 1 even 3 px further in, so no edge pixel keeps wall colour.
let deep = CIFilter.morphologyMinimum()
deep.inputImage = mask.clampedToExtent()
deep.radius = 3
let threshold = CIFilter.colorThreshold()
threshold.inputImage = deep.outputImage!.cropped(to: extent)
threshold.threshold = 0.98
let interior = threshold.outputImage!.cropped(to: extent)

// 3. Interior colours spread outward: blur the interior-only image. Core Image blurs
//    premultiplied pixels, and CIColorMatrix un-premultiplies before it runs, so forcing
//    alpha to 1 leaves an alpha-weighted average of nearby interior colours.
let interiorOnly = photo.applyingFilter("CIBlendWithMask", parameters: [
    kCIInputBackgroundImageKey: clear, kCIInputMaskImageKey: interior,
])
let spread = interiorOnly.clampedToExtent()
    .applyingGaussianBlur(sigma: 4)
    .cropped(to: extent)
    .applyingFilter("CIColorMatrix", parameters: ["inputAVector": CIVector(x: 0, y: 0, z: 0, w: 0), "inputBiasVector": CIVector(x: 0, y: 0, z: 0, w: 1)])

// 4. Keep real pixels inside, use the spread colour at the edge, then apply the mask.
let colour = photo.applyingFilter("CIBlendWithMask", parameters: [
    kCIInputBackgroundImageKey: spread, kCIInputMaskImageKey: interior,
])
let cutout = colour.applyingFilter("CIBlendWithMask", parameters: [
    kCIInputBackgroundImageKey: clear, kCIInputMaskImageKey: alpha,
])

do {
    guard let srgb = CGColorSpace(name: CGColorSpace.sRGB) else { fail("no sRGB colour space", 70) }
    try CIContext().writePNGRepresentation(of: cutout, to: URL(fileURLWithPath: args[2]), format: .RGBA8, colorSpace: srgb)
} catch {
    fail("cannot write \(args[2]): \(error)", 73)
}
