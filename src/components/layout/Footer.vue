<template>
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-content">
        <div class="footer-section">
          <h3>关于我们</h3>
          <p>购物商城 - 您的专属购物平台</p>
        </div>

        <div class="footer-section">
          <h3>客户服务</h3>
          <ul>
            <li>帮助中心</li>
            <li>退换货政策</li>
            <li>配送说明</li>
          </ul>
        </div>

        <div class="footer-section">
          <h3>联系我们</h3>
          <ul>
            <li>客服电话: 400-123-4567</li>
            <li>邮箱: service@shop.com</li>
          </ul>
        </div>

        <div class="footer-section">
          <h3>关注我们</h3>
          <div class="social-links">
            <span>微信</span>
            <span>微博</span>
            <span>抖音</span>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <p>&copy; 2024 购物商城. All rights reserved.</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
</script>

<style scoped>
.footer {
  width: 100%;
  background: linear-gradient(135deg, #2c3e50 0%, #1a252f 100%);
  color: #ecf0f1;
  padding: 50px 0 25px;
}

.footer-container {
  width: 100%;
  max-width: 1580px;
  margin: 0 auto;
  padding: 0 40px;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 40px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}

.footer-section {
  flex: 1;
  min-width: 200px;
}

.footer-section h3 {
  margin-bottom: 20px;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
}

.footer-section p {
  opacity: 0.8;
  line-height: 1.6;
}

.footer-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-section ul li {
  margin-bottom: 12px;
  cursor: pointer;
  opacity: 0.8;
  transition: all 0.3s;
}

.footer-section ul li:hover {
  color: #409eff;
  opacity: 1;
  padding-left: 5px;
}

.social-links {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.social-links span {
  cursor: pointer;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  transition: all 0.3s;
}

.social-links span:hover {
  background: #409eff;
  color: #fff;
}

.footer-bottom {
  text-align: center;
  padding-top: 25px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-bottom p {
  margin: 0;
  opacity: 0.7;
  font-size: 14px;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .footer {
    padding: 30px 0 20px;
  }

  .footer-container {
    padding: 0 20px;
  }

  .footer-content {
    gap: 24px;
  }

  .footer-section {
    min-width: 45%;
  }

  .footer-section h3 {
    font-size: 16px;
    margin-bottom: 12px;
  }

  .footer-section ul li {
    font-size: 14px;
    margin-bottom: 8px;
  }

  .social-links {
    gap: 12px;
  }

  .social-links span {
    font-size: 14px;
    padding: 6px 12px;
  }

  .footer-bottom p {
    font-size: 12px;
  }
}

@media (max-width: 480px) {
  .footer {
    padding: 24px 0 16px;
  }

  .footer-container {
    padding: 0 16px;
  }

  .footer-content {
    flex-direction: column;
    gap: 20px;
  }

  .footer-section {
    min-width: 100%;
  }

  .footer-section h3 {
    font-size: 15px;
  }

  .social-links {
    justify-content: center;
  }
}
</style>
