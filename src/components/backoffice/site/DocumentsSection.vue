<template>
  <div class="documentsHandlerContainer">
    <div class="card mb-3">
      <div header-tag="header" class="p-1" role="tab">
        <div class="m-2 d-flex justify-content-between" block href="#" variant="info" role="button" tabindex="0" :aria-controls="'accordion-' + type" :aria-expanded="isOpen('accordion-' + type) ? 'true' : 'false'" @click="toggle('accordion-' + type)" @keydown.enter.space.self.prevent="toggle('accordion-' + type)">
          <h1>{{title}}<button @click="navigateTo('AddDocument')" class="ms-2 btn btn-primary">Ajouter</button></h1>
          <div class="d-flex flex-column justify-content-center">
            <img class="down-icon" src="../../../img/down.png" />
          </div>
        </div>
      </div>
      <div :id="'accordion-' + type" class="collapse" :class="{ show: isOpen('accordion-' + type) }" role="tabpanel">
        <div class="card-body">
          <DocumentContainer v-for="(document, key) in sortedByDate" 
            :key="document.filename"
            :document="document"
            :documentName="key"
            :type="type"
          ></DocumentContainer>
          <div v-if="!documents">Aucun document.</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { pushWithProps } from '../../../router/index'
import DocumentContainer from './DocumentContainer'
import { accordionMethods } from '../../../config/accordion'
export default {
  props:['title', 'type', 'documents'],
  data() {
    return {
    };
  },
  components: {
    DocumentContainer
  },
  methods: {
    ...accordionMethods,
    navigateTo(destination) {
      pushWithProps(destination, { title: this.title, type: this.type })
    }
  },
  computed: {
    sortedByDate() {
      const datas = {
        ...this.documents
      }
      var sorted = Object.keys( datas ).sort(function( a, b ) {
        return datas[a].uploadDate < datas[b].uploadDate
      }).map(function( sortedKey ) {
          return [sortedKey, datas[ sortedKey ]];
      });
      return sorted ? Object.fromEntries(sorted) : {}
    }
  }
};
</script>

<style>

</style>