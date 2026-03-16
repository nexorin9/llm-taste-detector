import React from 'react';
import { Link } from 'react-router-dom';

function Test() {
  return (
    <div className="test-page">
      <h2>测试配置</h2>
      <Link to="/results">查看结果</Link>
    </div>
  );
}

export default Test;
