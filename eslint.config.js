import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  { ignores: ['dist/', 'emulator-data/', 'firebase-export-*/', 'docker/'] },
  js.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      'no-mixed-spaces-and-tabs': 'warn',
      'no-unused-vars': 'warn',
      'vue/no-unused-components': 'warn',
      // not in eslint-plugin-vue 7 "essential": legacy component names
      'vue/multi-word-component-names': 'warn',
      'vue/no-reserved-component-names': 'warn',
    },
  },
]
