import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="home-page">
      <h1>LLM Taste Detector</h1>
      <p>分析大语言模型偏好</p>
      <Link to="/test">开始测试</Link>
    </div>
  );
}

export default Home;
