import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Car, Heart, Users, Briefcase, Zap, HelpCircle, ChevronDown, CheckCircle } from 'lucide-react';

const PROBLEMS = [
  {
    category: "Accidents (අනතුරු)",
    icon: <Car color="#FF5252" />,
    problem: "Most people lose 30-50% of their savings when a major road accident happens without insurance.",
    solution: "We cover 100% of repairs and medical bills within 24 hours."
  },
  {
    category: "Family Security (පවුලේ ආරක්ෂාව)",
    icon: <Users color="#673AB7" />,
    problem: "If the main breadwinner is lost, a family's lifestyle drops by 80% within 3 months.",
    solution: "Lump sum payment of 10M-50M to ensure your kids' education continues."
  },
  {
    category: "Health (සෞඛ්‍යය)",
    icon: <Heart color="#E91E63" />,
    problem: "Critical illnesses like heart attacks or cancer can cost over 5M for modern treatment.",
    solution: "Global hospital coverage and cashless treatment in 500+ clinics."
  },
  {
    category: "Business Loss (ව්‍යාපාරික පාඩු)",
    icon: <Briefcase color="#FF9800" />,
    problem: "Fire or natural disasters can wipe out 10 years of business growth in 10 minutes.",
    solution: "Total property and equipment insurance with swift recovery funds."
  }
];

const ProblemBoard = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1 }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <header style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--text-dark)' }}>Real Challenges. One Solution.</h1>
        <p style={{ color: 'var(--text-light)', fontSize: '1.1rem', maxWidth: '600px', margin: '0.8rem auto' }}>Insurance isn't just a paper. It's the shield between your family and these potential life events.</p>
      </header>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        style={{ display: 'grid', gap: '1.5rem' }}
      >
        {PROBLEMS.map((prob, index) => (
          <motion.div 
            key={index}
            variants={item}
            className="glass-card"
            style={{ padding: '1.2rem 2rem', cursor: 'pointer', transition: 'border 0.2s', border: openIndex === index ? '2px solid var(--primary)' : '1px solid var(--border)' }}
            onClick={() => setOpenIndex(openIndex === index ? null : index)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {prob.icon}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.2rem', color: 'var(--text-dark)' }}>{prob.category}</h3>
                </div>
              </div>
              <ChevronDown style={{ transform: openIndex === index ? 'rotate(180deg)' : 'none', transition: '0.3s', color: 'var(--text-light)' }} />
            </div>

            {openIndex === index && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                  <div style={{ background: '#FFF5F5', padding: '1.5rem', borderRadius: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#B71C1C', fontWeight: 700, marginBottom: '0.8rem' }}>
                      <AlertTriangle size={18} /> THE RISK
                    </div>
                    <p style={{ fontSize: '0.95rem', lineHeight: '1.6', color: '#B71C1C' }}>{prob.problem}</p>
                  </div>
                  <div style={{ background: '#E8F5E9', padding: '1.5rem', borderRadius: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#1B5E20', fontWeight: 700, marginBottom: '0.8rem' }}>
                      <CheckCircle size={18} /> OUR SHIELD
                    </div>
                    <p style={{ fontSize: '0.95rem', lineHeight: '1.6', color: '#1B5E20' }}>{prob.solution}</p>
                  </div>
                </div>
                
                <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center' }}>
                  <button className="btn btn-primary" style={{ padding: '0.7rem 2rem' }}>
                    Calculate Premium for {prob.category}
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
      </motion.div>

      <footer style={{ marginTop: '4rem', padding: '3rem', background: 'var(--text-dark)', borderRadius: '24px', color: 'white' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '0.5rem' }}>Ready to protect your life?</h2>
            <p style={{ opacity: 0.6 }}>Join over 1M+ families who trust Life Solution.</p>
          </div>
          <button className="btn btn-primary" style={{ background: 'var(--white)', color: 'var(--text-dark)', padding: '1rem 2rem' }}>
            Get a Quote Now
          </button>
        </div>
      </footer>
    </div>
  );
};

export default ProblemBoard;
