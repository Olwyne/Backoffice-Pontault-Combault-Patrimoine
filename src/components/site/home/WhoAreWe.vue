<template>
  <div class="whoAreWeContainer">
    <h2>{{whoarewe.title}}</h2>
    <div class="videoContainer">
      <iframe 
        v-if="whoarewe.video"
        width="560" 
        height="315" 
        :src="whoarewe.video" 
        frameborder="0" 
        allowfullscreen>
      </iframe>
      <img class="imgWhoAreWe" v-if="!whoarewe.video" :src="whoarewe.image || defaultImage" alt="L'équipe de l'association">
    </div>
    <div class="contentContainer">
      <h3>{{whoarewe.subtitle}}</h3>
      <div v-html="whoarewe.content" class="content">
      </div>
    </div>
  </div>
</template>

<script>
import { get, ref } from 'firebase/database'
import { db } from '../../../config/db'
import defaultImage from '../../../img/site/whoarewe.jpg'
export default {
  data() {
    return {
      whoarewe: {},
      defaultImage
    };
  },
  components: {
  },
  methods: {
  },
  created() {
    get(ref(db, 'site/contents/home/whoarewe')).then((snapshot) => {
      this.whoarewe = snapshot.val() ? snapshot.val() : {}
    });
  }
};
</script>

<style>

.videoContainer {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 30px;
}
.content {
  text-align: justify;
  text-align-last: left;
}
.imgWhoAreWe {
  width:700px;
}
</style>