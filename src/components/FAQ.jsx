import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const FAQ = ({ settings = {} }) => {
  const [openItem, setOpenItem] = useState(null);
  const storeName = settings.storeName || 'Ayurmitti';
  const email = settings.email || 'info@ayurmitti.com';

  const faqs = [
    {
      question: "Is Multani Mitti suitable for my skin type?",
      answer: "Multani Mitti is generally suitable for all skin types. For oily skin, use with rose water; for dry skin, mix with honey or milk; for sensitive skin, add aloe vera gel. Always do a patch test first."
    },
    {
      question: "How often should I use Multani Mitti?",
      answer: "For normal to oily skin, use 2-3 times per week. For dry or sensitive skin, limit to 1-2 times per week. Consistency is key for best results."
    },
    {
      question: "Can I leave it on overnight?",
      answer: "No, we don't recommend leaving Multani Mitti on overnight. It should be washed off after 15-20 minutes once it's dry to prevent over-drying of the skin."
    },
    {
      question: "What's the difference between your product and regular clay?",
      answer: "Our Multani Mitti is 100% pure, sourced from authentic regions, and processed using traditional methods that preserve its natural mineral content. Regular clays may contain additives or be less effective."
    },
    {
      question: "Can I use it on body and hair?",
      answer: "Yes! Multani Mitti is excellent for body acne and can be used as a hair mask to reduce oiliness and promote scalp health. Just adjust the consistency accordingly."
    },
    {
      question: "How long will one pack last?",
      answer: "A 100g pack typically lasts 2-3 months with regular use (2-3 times per week). The 200g pack offers better value and lasts 4-6 months."
    },
    {
      question: "Is it safe during pregnancy?",
      answer: "Yes, our 100% natural Multani Mitti is generally safe during pregnancy. However, we always recommend consulting with your healthcare provider before introducing new skincare products."
    },
    {
      question: "What's the shelf life of the product?",
      answer: "Unopened, our Multani Mitti has a shelf life of 24 months. Once opened, use within 12 months and store in a cool, dry place away from moisture."
    },
    {
      question: "Can I mix it with other ingredients?",
      answer: "Absolutely! You can mix with rose water, honey, yogurt, aloe vera, turmeric, or neem powder based on your skin concerns. Each combination offers unique benefits."
    }
  ];

  const toggleItem = (index) => {
    setOpenItem(openItem === index ? null : index);
  };

  return (
    <section id="faq" className="py-20 bg-gradient-to-b from-white to-sand/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-brown mb-6">
            Frequently Asked Questions
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Everything you need to know about {storeName} Multani Mitti
          </p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-md hover:shadow-lg transition-shadow duration-300"
            >
              <button
                onClick={() => toggleItem(index)}
                className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gold/5 transition-colors duration-200 rounded-2xl"
              >
                <h3 className="text-lg font-semibold text-gray-900 pr-4">
                  {faq.question}
                </h3>
                <div className="flex-shrink-0">
                  {openItem === index ? (
                    <ChevronUp className="w-5 h-5 text-gold" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </button>
              
              {/* Answer */}
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openItem === index ? 'max-h-96' : 'max-h-0'
                }`}
              >
                <div className="px-6 pb-4 text-gray-600 leading-relaxed">
                  {faq.answer}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Contact Support */}
        <div className="mt-16 bg-gradient-to-r from-brown to-gold rounded-3xl p-8 md:p-12 text-white text-center">
          <h3 className="text-2xl font-serif font-bold mb-4">
            Still have questions?
          </h3>
          <p className="text-white/90 mb-6 max-w-2xl mx-auto">
            Our skincare experts are here to help you with personalized advice and support
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href={`mailto:${email}?subject=Support%20Request%20-%20${storeName}`} 
              className="bg-white text-brown px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-300 inline-block text-center"
            >
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
