import { createApp } from 'vue'
import 'vuetify/styles'
import { createVuetifyApp } from '../plugins/vuetify.js'
import Settings from '../pages/Settings.vue'

createApp(Settings).use(createVuetifyApp()).mount('#app')
