import { useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar/Navbar'
import Footer from '../components/Footer/Footer'
import CartSidebar from '../components/Cart/CartSidebar'
import AuthModal from '../components/Auth/AuthModal'
import ProfileModal from '../components/Profile/ProfileModal'
import CheckoutModal from '../components/Checkout/CheckoutModal'
import Toast from '../components/shared/Toast'
import WhatsAppFloat from '../components/shared/WhatsAppFloat'

const faqData = [
  {
    category: 'Orders & Shipping',
    questions: [
      {
        q: 'Is Cash on Delivery (COD) available?',
        a: 'No, we do not offer Cash on Delivery. All orders must be prepaid via UPI, credit/debit card, or net banking. This helps us ensure faster processing and dispatch of your order.'
      },
      {
        q: 'How will I receive my order tracking details?',
        a: 'Once your order is shipped, we will share the courier details and tracking link directly on your WhatsApp number. You can track your shipment in real-time.'
      },
      {
        q: 'How long does delivery take?',
        a: 'Standard delivery takes 5-7 business days across India. Metro cities may receive orders within 3-5 days. You will receive a WhatsApp notification once your order is dispatched.'
      },
      {
        q: 'Do you ship across all of India?',
        a: 'Yes! We deliver to all pin codes across India.'
      },
      {
        q: 'Can I change my delivery address after placing an order?',
        a: 'Address changes are possible only before the order is dispatched. Please contact us on WhatsApp at +91 96491 02015 immediately after placing your order if you need to update the address.'
      }
    ]
  },
  {
    category: 'Payments',
    questions: [
      {
        q: 'What payment methods do you accept?',
        a: 'We accept UPI (PhonePe, Google Pay, Paytm), credit cards, debit cards, and net banking. All payments are processed through secure gateways.'
      },
      {
        q: 'Is it safe to pay online on your website?',
        a: 'Absolutely. Our payment gateway uses 256-bit SSL encryption to ensure your financial data is completely secure.'
      },
      {
        q: 'Will I get a payment confirmation?',
        a: 'Yes, you will receive an instant order confirmation on your registered email and WhatsApp number with the order details and payment receipt.'
      }
    ]
  },
  {
    category: 'Products & Quality',
    questions: [
      {
        q: 'Are your products authentic and handcrafted?',
        a: 'Yes, all our products are 100% authentic and sourced directly from skilled artisans in Rajasthan. Each piece is carefully inspected for quality before shipping.'
      },
      {
        q: 'How do I choose the right size?',
        a: 'Each product page has a detailed size chart. If you\'re unsure, you can message us on WhatsApp with your measurements and our team will help you pick the perfect size.'
      },
      {
        q: 'Will the color be exactly as shown in the photos?',
        a: 'We ensure our product photos are as accurate as possible. However, slight variations may occur due to screen settings and lighting during photography. The fabric quality remains the same.'
      }
    ]
  },
  {
    category: 'Account & Support',
    questions: [
      {
        q: 'How do I contact customer support?',
        a: 'You can reach us on WhatsApp at +91 96491 02015 for the fastest response. You can also email us at info@vimshacollection.com or use the contact form on our website.'
      },
      {
        q: 'Do I need an account to place an order?',
        a: 'Yes, creating an account helps you track your orders, save addresses, and manage your wishlist. It only takes a minute to register.'
      },
      {
        q: 'What are your business hours?',
        a: 'Our team is available Monday to Saturday, 10AM to 8PM. For WhatsApp queries, you may leave a message anytime and we will respond during business hours.'
      }
    ]
  }
]

function FAQItem({ question, answer }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className={`faq-item${isOpen ? ' open' : ''}`}>
      <button className="faq-question" onClick={() => setIsOpen(!isOpen)}>
        <span>{question}</span>
        <div className="faq-toggle-icon">
          <span className="faq-icon-bar horizontal"></span>
          <span className={`faq-icon-bar vertical${isOpen ? ' hide' : ''}`}></span>
        </div>
      </button>
      <div className="faq-answer" style={{ maxHeight: isOpen ? '500px' : '0', padding: isOpen ? '0 24px 22px' : '0 24px' }}>
        <p>{answer}</p>
      </div>
    </div>
  )
}

function FAQPage() {
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  return (
    <>
      <Navbar />
      <section className="page-header">
        <div className="container">
          <h1>Frequently Asked Questions</h1>
          <div className="breadcrumb-nav"><Link to="/">Home</Link> <span>/</span> <span>FAQ</span></div>
        </div>
      </section>
      <section className="faq-page">
        <div className="container">
          <div className="faq-intro" data-aos="fade-up">
            <span className="section-tag">Got Questions?</span>
            <h2>We've Got Answers</h2>
            <p>Find answers to commonly asked questions about orders, shipping, payments, and more.</p>
          </div>
          <div className="faq-grid">
            {faqData.map((cat, catIdx) => (
              <div key={catIdx} className="faq-category" data-aos="fade-up" data-aos-delay={catIdx * 80}>
                <h3 className="faq-category-title">
                  <i className={`fas fa-${catIdx === 0 ? 'truck' : catIdx === 1 ? 'credit-card' : catIdx === 2 ? 'gem' : 'headset'}`}></i>
                  {cat.category}
                </h3>
                <div className="faq-list">
                  {cat.questions.map((item, idx) => (
                    <FAQItem key={idx} question={item.q} answer={item.a} />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="faq-cta" data-aos="fade-up">
            <h3>Still have questions?</h3>
            <p>Our team is happy to help. Reach out to us directly.</p>
            <div className="faq-cta-buttons">
              <a href="https://api.whatsapp.com/send/?phone=919649102015&text&type=phone_number&app_absent=0" target="_blank" rel="noreferrer" className="btn-primary"><i className="fab fa-whatsapp"></i> Chat on WhatsApp</a>
              <Link to="/contact" className="btn-outline"><i className="fas fa-envelope"></i> Contact Us</Link>
            </div>
          </div>
        </div>
      </section>
      <Footer />
      <CartSidebar onCheckout={() => setCheckoutOpen(true)} />
      <AuthModal />
      <ProfileModal />
      <CheckoutModal isOpen={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
      <Toast />
      <WhatsAppFloat />
    </>
  )
}

export default FAQPage
