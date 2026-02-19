<script setup>
import Header from './components/layout/Header.vue'
import Footer from './components/layout/Footer.vue'
</script>

<template>
  <div id="app">
    <Header />
    <main class="main-content">
      <router-view />
    </main>
    <Footer />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background: #FEF7F7;
}

#app {
  min-height: 100vh;
  min-width: 1200px;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  width: 100%;
  min-width: 1200px;
  max-width: 1580px;
  margin: 0 auto;
}

.main-content {
  flex: 1;
}
</style>
