import { createApp } from 'vue'
import 'vuetify/styles'
import { createVuetifyApp } from '../plugins/vuetify.js'
import Editor from '../pages/Editor.vue'

createApp(Editor).use(createVuetifyApp()).mount('#app')
