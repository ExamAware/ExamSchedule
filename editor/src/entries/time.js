import { createApp } from 'vue'
import 'vuetify/styles'
import { createVuetifyApp } from '../plugins/vuetify.js'
import Clock from '../pages/Clock.vue'

createApp(Clock).use(createVuetifyApp()).mount('#app')
