import { createApp } from 'vue'
import 'vuetify/styles'
import { createVuetifyApp } from '../plugins/vuetify.js'
import Home from '../pages/Home.vue'

createApp(Home).use(createVuetifyApp()).mount('#app')
