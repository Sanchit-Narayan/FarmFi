import React from 'react';
import Header from '../global/Dashboards_comp/Header/Header';
import LoanCard from '../global/Dashboards_comp/LoanCard/LoanCard';
import FarmPerformance from '../global/Dashboards_comp/FarmPerformance/FarmPerformance';
import PaymentItem from '../global/Dashboards_comp/PaymentItem/PaymentItem';
import ResourceItem from '../global/Dashboards_comp/ResourceItem/ResourceItem';
import Footer from '../global/Dashboards_comp/Footer/Footer';
import './Dashboard.css';

function Dashboard() {
  const activeLoans = [
    {
      id: 1,
      title: 'Irrigation System',
      dueIn: 'Due in 8 months',
      amount: '₹1,12,500',
      interestRate: '8% interest',
      repaidPercentage: 30,
      repaidAmount: '₹33,750',
      totalAmount: '₹1,12,500',
      interestType: 'red'
    },
    {
      id: 2,
      title: 'Seed Purchase',
      dueIn: 'Due in 3 months',
      amount: '₹75,000',
      interestRate: '5% interest',
      repaidPercentage: 60,
      repaidAmount: '₹45,000',
      totalAmount: '₹75,000',
      interestType: 'green'
    }
  ];

  const upcomingPayments = [
    { id: 1, title: 'Irrigation Loan', dueIn: 'Due in 5 days', amount: '₹9,375' },
    { id: 2, title: 'Seed Purchase', dueIn: 'Due in 3 weeks', amount: '₹6,225' }
  ];

  const resources = [
    {
      id: 1,
      title: 'Sustainable Irrigation Practices',
      description: 'Learn how to reduce water usage while improving crop yields'
    },
    {
      id: 2,
      title: 'Financial Management for Farmers',
      description: 'Tips on budgeting and managing farm finances effectively'
    },
    {
      id: 3,
      title: 'Organic Certification Guide',
      description: 'Step-by-step process to get your produce certified organic'
    }
  ];

  return (
    <div className="dashboard-container">
      <Header userName="Shoumik" />
      
      <div className="main-content">
        <div className="left-column">
          <section className="section">
            <div className="section-header">
              <h2>Your Active Loans</h2>
              <a href="#" className="view-all">View All →</a>
            </div>
            {activeLoans.map(loan => (
              <LoanCard key={loan.id} {...loan} />
            ))}
          </section>

          <FarmPerformance />
        </div>

        <div className="right-column">
          <section className="section">
            <h2>Upcoming Payments</h2>
            {upcomingPayments.map(payment => (
              <PaymentItem key={payment.id} {...payment} />
            ))}
            <a href="#" className="view-schedule">View Payment Schedule</a>
          </section>

          <section className="section">
            <h2>Training & Resources</h2>
            {resources.map(resource => (
              <ResourceItem key={resource.id} {...resource} />
            ))}
            <a href="#" className="browse-resources">Browse All Resources</a>
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default Dashboard;