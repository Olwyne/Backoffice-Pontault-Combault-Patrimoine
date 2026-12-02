// vue-leaflet sets the default marker icon URLs itself
import "leaflet/dist/leaflet.css";
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { onAuthStateChanged } from 'firebase/auth'
import { ref, get } from 'firebase/database'
import App from './App.vue'
import router from './router/index'
import { db, auth } from './config/db'

/* Boostrap */
import 'bootstrap/dist/css/bootstrap.css';

/* Stores */
import { useUserStore } from "./store/userStore";

const pinia = createPinia()
const userStore = useUserStore(pinia)

let app;

const mountApp = () => {
  if (!app) {
    app = createApp(App)
    app.use(pinia)
    app.use(router)
    app.directive('vpshow', vpshow)
    app.mount('#app')
  }
}

onAuthStateChanged(auth, user => {
  if(user) {
    get(ref(db, 'site/users/' + user.uid)).then(function(snapshot) {
      userStore.fetchUser(snapshot.val());
      userStore.setIsVerified(user.emailVerified)
      mountApp()
    });
  }
  else {
    mountApp()
  }
});

/* DIRECTIVEs */

const vpshow = {
  inViewport (el) {
    var rect = el.getBoundingClientRect()
    return !(rect.bottom < 0 || rect.right < 0 ||
             rect.left > window.innerWidth ||
             rect.top > window.innerHeight)
  },

  beforeMount(el, binding) {
    if(binding.value === 'left') {
      el.classList.add('lbefore-enter')
    }
    else {
      el.classList.add('rbefore-enter')
    }

    el.$onScroll = function() {
      if (binding.dir.inViewport(el)) {
        if(binding.value === 'left') {
          el.classList.remove('lbefore-enter')
        }
        else {
          el.classList.remove('rbefore-enter')
        }
        el.classList.add('enter')

        binding.dir.unmounted(el, binding)
      }
    }
    document.addEventListener('scroll', el.$onScroll)
  },

  mounted(el) {
    el.$onScroll()
  },

  unmounted(el) {
    document.removeEventListener('scroll', el.$onScroll)
    delete el.$onScroll
  }
}
