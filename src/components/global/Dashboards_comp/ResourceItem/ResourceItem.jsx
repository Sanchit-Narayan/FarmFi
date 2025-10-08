import React from 'react';
import './ResourceItem.css';

function ResourceItem({ title, description }) {
  return (
    <div className="resource-item">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export default ResourceItem;