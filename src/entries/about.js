import { createApp } from 'vue'
import 'vuetify/styles'
import { createVuetifyApp } from '../plugins/vuetify.js'
import About from '../pages/About.vue'

createApp(About).use(createVuetifyApp()).mount('#app')
