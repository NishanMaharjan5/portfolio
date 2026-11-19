// Portfolio Data
// `categories` drives the filter tabs (all / ai / web / data); a project can carry more than one.
const portfolioItems = [
    {
        id: 1,
        title: "FutStats \u2014 Computer-Vision Futsal Analytics",
        categories: ["ai"],
        icon: "fas fa-futbol",
        description: "Upload a raw futsal match video, get back a tactical dashboard: possession splits, positional heatmaps, pass networks and an annotated tracked-player video. Detection is a YOLOv8 model I trained on a dataset I built myself \u2014 498 hand-labeled frames, 3,738 annotations \u2014 reaching mAP@50 of 92%. ByteTrack maintains player identity across frames. 2nd runner-up, [EVENT NAME].",
        stack: "Python \u00b7 YOLOv8 \u00b7 ByteTrack \u00b7 OpenCV \u00b7 scikit-learn \u00b7 FastAPI \u00b7 ffmpeg",
        repo: "https://github.com/NishanMaharjan5/Futstats"
    },
    {
        id: 2,
        title: "Automated Assignment Grading & Feedback System",
        categories: ["ai", "web"],
        icon: "fas fa-graduation-cap",
        description: "Teachers write a rubric; a fine-tuned DistilBERT model proposes a score for each criterion and a teacher approves or overrides it before any student sees a grade. Scores QWK 0.841 on the public ASAP-AES benchmark \u2014 statistically indistinguishable from a second human rater \u2014 against 0.765 for a Sentence-BERT + Ridge baseline. Python code submissions are executed inside an OS-level sandbox with no file or network access.",
        stack: "PyTorch \u00b7 Hugging Face Transformers \u00b7 Flask \u00b7 PostgreSQL \u00b7 React (Vite)",
        repo: "https://github.com/NishanMaharjan5/grading-system"
    },
    {
        id: 3,
        title: "Receipt OCR Expense Tracker",
        categories: ["web", "ai"],
        icon: "fas fa-receipt",
        description: "Photograph a receipt and get a parsed, categorised expense. A two-stage OCR pipeline (OpenCV preprocessing, then EasyOCR extraction, then rule-based parsing) scores its own confidence and flags extractions it doesn't trust. Adds budget-vs-actual tracking, a trip-budget tracker, and a Plotly analytics dashboard with spending-pace projection.",
        stack: "FastAPI \u00b7 MongoDB \u00b7 React 19 \u00b7 EasyOCR \u00b7 OpenCV \u00b7 PyTorch \u00b7 Docker",
        repo: null,
        repoNote: "[UPDATE AFTER RENAMING Capstone-Project]"
    },
    {
        id: 4,
        title: "Telco Customer Churn Analysis",
        categories: ["data"],
        icon: "fas fa-chart-pie",
        description: "End-to-end churn study across 7,043 telecom customers. A Logistic Regression classifier (79.3% accuracy, 57.3% F1) predicts churn, and K-Means segmentation surfaced four customer groups \u2014 including an \u201cAt-Risk New High-Spenders\u201d segment churning at 48.3%. Explorable through an interactive ipywidgets dashboard.",
        stack: "Python \u00b7 scikit-learn \u00b7 Pandas \u00b7 NumPy \u00b7 Matplotlib \u00b7 Seaborn \u00b7 ipywidgets",
        repo: "https://github.com/NishanMaharjan5/customer-churn-analysis-ml"
    }
];

// Display labels for the category keys above
const categoryLabels = {
    ai: "AI & ML",
    web: "Web",
    data: "Data"
};

// DOM Elements
const menuBtn = document.querySelector('.menu-btn');
const navLinks = document.querySelector('.nav-links');
const portfolioContent = document.querySelector('.portfolio-content');
const filterBtns = document.querySelectorAll('.filter-btn');
const contactForm = document.getElementById('contactForm');

// Mobile Menu Toggle
menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    menuBtn.innerHTML = navLinks.classList.contains('active') 
        ? '<i class="fas fa-times"></i>' 
        : '<i class="fas fa-bars"></i>';
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuBtn.innerHTML = '<i class="fas fa-bars"></i>';
    });
});

// Initialize Portfolio
function initPortfolio() {
    // Clear the portfolio content
    portfolioContent.innerHTML = '';
    
    // Add all portfolio items initially
    portfolioItems.forEach(item => {
        const portfolioItem = document.createElement('div');
        portfolioItem.className = `portfolio-item ${item.categories.join(' ')}`;
        // space-separated list so a project can match more than one filter
        portfolioItem.setAttribute('data-category', item.categories.join(' '));

        const tags = item.categories
            .map(c => `<span class="portfolio-tag">${categoryLabels[c]}</span>`)
            .join('');

        const repoLink = item.repo
            ? `<a href="${item.repo}" target="_blank" rel="noopener" class="portfolio-repo">
                   <i class="fab fa-github"></i> View Repo
               </a>`
            : `<span class="portfolio-repo pending">${item.repoNote}</span>`;

        portfolioItem.innerHTML = `
            <div class="portfolio-img">
                <i class="${item.icon}"></i>
            </div>
            <div class="portfolio-info">
                <div class="portfolio-tags">${tags}</div>
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <p class="portfolio-stack">${item.stack}</p>
                ${repoLink}
            </div>
        `;

        portfolioContent.appendChild(portfolioItem);
    });
    
    // Add event listeners to filter buttons
    filterBtns.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            filterBtns.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            button.classList.add('active');
            
            const filterValue = button.getAttribute('data-filter');
            
            // Filter portfolio items
            const allItems = document.querySelectorAll('.portfolio-item');
            allItems.forEach(item => {
                const cats = (item.getAttribute('data-category') || '').split(' ');
                if (filterValue === 'all' || cats.includes(filterValue)) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                    }, 10);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

// Contact Form Submission
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get form values
        const name = contactForm.querySelector('input[type="text"]').value;
        const email = contactForm.querySelector('input[type="email"]').value;
        const subject = contactForm.querySelectorAll('input[type="text"]')[1].value;
        const message = contactForm.querySelector('textarea').value;
        
        // Simple validation
        if (!name || !email || !subject || !message) {
            showNotification('Please fill in all fields', 'error');
            return;
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showNotification('Please enter a valid email address', 'error');
            return;
        }
        
        // Simulate form submission
        showNotification(`Thank you ${name}! Your message has been sent.`, 'success');
        
        // Reset form
        contactForm.reset();
        
        // Log form data (for debugging)
        console.log('Contact Form Submitted:', { name, email, subject, message });
    });
}

// Notification System
function showNotification(message, type = 'success') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        font-weight: 500;
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-width: 300px;
        max-width: 400px;
        transform: translateX(150%);
        transition: transform 0.3s ease;
        z-index: 9999;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        background-color: ${type === 'success' ? '#4CAF50' : '#f44336'};
    `;
    
    // Add close button style
    notification.querySelector('.notification-close').style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 1.5rem;
        cursor: pointer;
        margin-left: 15px;
        line-height: 1;
    `;
    
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(150%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 5000);
    
    // Close button event
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.style.transform = 'translateX(150%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    });
}

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.1)';
    }
});

// Initialize everything when page loads
document.addEventListener('DOMContentLoaded', () => {
    initPortfolio();
    
    // Add smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
});