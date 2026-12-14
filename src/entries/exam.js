import { createApp } from 'vue'
import 'vuetify/styles'
import { createVuetifyApp } from '../plugins/vuetify.js'
import Exam from '../pages/Exam.vue'

createApp(Exam).use(createVuetifyApp()).mount('#app')
