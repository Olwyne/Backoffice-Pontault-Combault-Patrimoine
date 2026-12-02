<template>
  <div class="documentsHandlerContainer">
    <div class="card mb-3">
      <div header-tag="header" class="p-1" role="tab">
        <div class="m-2 d-flex justify-content-between" block href="#" variant="info" role="button" tabindex="0" :aria-controls="'accordion-' + type" :aria-expanded="isOpen('accordion-' + type) ? 'true' : 'false'" @click="toggle('accordion-' + type)" @keydown.enter.space.self.prevent="toggle('accordion-' + type)">
          <h1>{{title}}<button v-if="type === 'reviews' || type === 'news'" @click="navigateTo(type)" class="ms-2 btn btn-primary">Ajouter</button></h1>
          <div class="d-flex flex-column justify-content-center">
            <img class="down-icon" src="../../../img/down.png" />
          </div>
        </div>
      </div>
      <div :id="'accordion-' + type" class="collapse" :class="{ show: isOpen('accordion-' + type) }" role="tabpanel">
        <div class="card-body">
          <ContentContainer v-for="(content, key) in sortedByDate" 
            :key="key"
            :content="content"
            :type="type"
            :subtype="key"
          ></ContentContainer>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { pushWithProps } from '../../../router/index'
import ContentContainer from './ContentContainer'
import { accordionMethods } from '../../../config/accordion'
export default {
  props:['title', 'type', 'contents'],
  data() {
    return {
    };
  },
  components: {
    ContentContainer
  },
  methods: {
    ...accordionMethods,
    navigateTo(destination) {
      if(destination === 'reviews') {
       pushWithProps('AddReview', { title: this.title, type: this.type })
      }
      else {
        pushWithProps('AddNews', { title: this.title, type: this.type })
      } 
    }
  },
  created(){
  },
  computed: {
    sortedByDate() {
      if(this.type === 'reviews') {
        const datas = {
        ...this.contents
      }
      var sorted = Object.keys( datas ).sort(function( a, b ) {
        return datas[a].uploadDate < datas[b].uploadDate
      }).map(function( sortedKey ) {
          return [sortedKey, datas[ sortedKey ]];
      });

      return sorted ? Object.fromEntries(sorted) : {}

      }
      return this.contents
    }
  }
};
</script>

<style>

</style>