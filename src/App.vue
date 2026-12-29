<template>
  <div class="min-h-screen">
    <Navigation />
    <main>
      <Hero id="hero" />
      <About id="about" />
      <Technologies id="technologies" />
      <Portfolio id="portfolio" />
      <Contact id="contact" />
    </main>
    <Footer />
  </div>
</template>

<script lang="js">
import { defineComponent, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import Navigation from '@/components/Navigation.vue';
import Hero from '@/components/Hero.vue';
import About from '@/components/About.vue';
import Technologies from '@/components/Technologies.vue';
import Portfolio from '@/components/Portfolio.vue';
import Contact from '@/components/Contact.vue';
import Footer from '@/components/Footer.vue';
import {
  useSEO,
  createWebSiteStructuredData,
  createPersonStructuredData,
  createProfilePageStructuredData,
} from '@/composables/useSEO.ts';

export default defineComponent({
  name: 'App',
  components: {
    Navigation,
    Hero,
    About,
    Technologies,
    Portfolio,
    Contact,
    Footer,
  },
  setup() {
    const { locale } = useI18n();

    // Metadata SEO reactiva: se actualiza automáticamente al cambiar el idioma
    const seoMetadata = computed(() => ({
      title:
        locale.value === 'es'
          ? 'Darwin Gómez | Ingeniero de Software Full-Stack y Backend'
          : 'Darwin Gómez | Full-Stack & Backend Software Engineer',
      description:
        locale.value === 'es'
          ? 'Ingeniero de Software Full-Stack en Bogotá, Colombia, especializado en backend. Más de 8 años creando aplicaciones web escalables. Conoce mi portafolio.'
          : 'Full-Stack Software Engineer in Bogotá, Colombia, specialized in backend. 8+ years building scalable web applications. See my projects and get in touch.',
      type: 'website',
      url: '/',
    }));

    // Datos estructurados reactivos por idioma
    const structuredData = computed(() => ({
      '@context': 'https://schema.org',
      '@graph': [
        createWebSiteStructuredData(locale.value),
        createPersonStructuredData(locale.value),
        createProfilePageStructuredData(locale.value),
      ],
    }));

    useSEO(seoMetadata, structuredData);

    return {};
  },
});
</script>
