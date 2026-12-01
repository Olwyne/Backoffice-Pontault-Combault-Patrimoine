<template>
  <div class="baladeMap">
                <l-map id="vuemap" :zoom="zoom" :center="center">
                    <l-tile-layer :url="url"></l-tile-layer>
                    <l-polyline :lat-lngs="polyline.latlngs"
                                :color="polyline.color" />
                    
                    <marker-popup v-for="(marker,i) in markerList" :key="i"
                                  :position="formated(marker.coord)"
                                  :text="marker.text"
                                  :icontest="marker.category" 
                                  />
                    <l-control>
                        <div @click="increaseCenter" class="localisationButton"><img src="../../../img/target-me.svg" /></div>
                    </l-control>
                </l-map>
            </div>
</template>


<script>
  import { db } from '../../../config/db'
import { categoryMarker } from '../../../config/markers'
  import {LMap, LTileLayer, LMarker, LPolyline, LControl} from 'vue2-leaflet'
  import MarkerPopup from "./MarkerPopup";
  import { latLng } from "leaflet";
    import {mapActions, mapGetters} from 'vuex'

  export default {
    name: 'Map',
    props:["newcoords", 'locations'],
    data () {
      return {
        markerList: [],
        url: 'https://tile.openstreetmap.de/{z}/{x}/{y}.png',
        //url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
        zoom: 13,
        center: [48.801255, 2.607598],
        bounds: null, 
        attribution:
        '&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors',
        polyline: {
          latlngs: [],
          color: "green"
        },
        walk:[],
        balade:null,
        lieuxBalade: []
      };
    },
    watch:{
      newcoords:function(){
        this.polyline.latlngs=this.newcoords
      }, 
     locations:function(){

        this.walk=this.locations
        this.addMarkerLocation()
     }
      
    }, 
    components: {
      LMap,
      LTileLayer,
      LMarker,
      LPolyline,
      LControl,
      MarkerPopup,
      
    },
    methods: {
        ... mapActions([
            'setActiveLocation',
            'setActivePage'
        ]),
        setLocations(){
             this.locations.forEach(function(childSnapshot) {
                let self=this
                this.walk.push(childSnapshot)
             })
          },
        formated(coords) {
            return latLng(coords)
        },
        increaseCenter() {
            this.center = [this.center[0] + 0.000000000001, this.center[1] + 0.000000000001]
        },  
        trackPosition() {
            if (navigator.geolocation) {
            navigator.geolocation.watchPosition(this.successPosition, this.failurePosition, {enableHighAccuracy: true,
                //timeout: 15000,
                maximumAge: 0,
                })
            } 
            /*else {
            alert(`Browser doesn't support Geolocation`)
            }*/
        },
        successPosition: function (position) {
            this.center = [position.coords.latitude, position.coords.longitude]
            //console.log(this.center)
        },
        failurePosition: function (err) {
            //alert('Error Code: ' + err.code + ' Error Message: ' + err.message)
            console.log(" ")
        },
        addMarkerLocation() {
            let self = this
            self.markerList.splice(0,self.markerList.length)
            var query = db.ref('app/locations/').orderByKey();
            query.once("value")
                .then(function (snapshot) {
                    snapshot.forEach(function (childSnapshot) {
                        var name = (childSnapshot.val());
                        const { icon: catIcon, color: catColor } = categoryMarker(name.category)
            let textContent = "<div class='popupTitle' style='color:"+catColor+";'><b>"+name.name+"</b></div>"
                        
                        if (name.gps) {
                                
                                for (var i = 0; i <= self.walk.length; i++) {
                                    if (name.name == self.walk[i]) {
                                        
                                        self.markerList.push({ coord: name.gps, text: textContent, category: catIcon })
                                    }
                                }                            
                        }
                    });
                });
        },
        addWalk() {
            let self = this
            var query = db.ref('app/walks/').orderByKey();
            query.once("value").then(function (snapshot) {
                snapshot.forEach(function (childSnapshot) {
                    var name = (childSnapshot.val());
                    if (name.name == self.walk.name) {
                        self.polyline.latlngs.push(name.gps)
                        if (name.category == "Histoire") {
                            self.polyline.color = "#741d89"
                        }
                        else if (name.category == "Culte") {
                            self.polyline.color = "#a21414"
                        }
                        else if (name.category == "Nature") {
                            self.polyline.color = "#539312"
                        }
                        else if (name.category == "Culture") {
                            self.polyline.color = "#e66f13"
                        }
                        else if (name.category == "Parc") {
                            self.polyline.color = "#d9d217"
                        }
                        else {
                            self.polyline.color = "#000000"
                        }
                    }
                });
            });
        },
    },
    mounted: function() {
    
        this.walk=this.locations
        //this.trackPosition()
     
    },
    computed:{
        ... mapGetters([
            'getActivePage',
            'getActiveWalk'
        ]),
    },
  };

</script>


<style>
    .baladeMap #vuemap {
        width: 100%;
        height: 55vh;
    }

    .baladeContainer {
        padding: 0.5em;
        height: 17vh;
        display: flex;
        flex-direction: column;
        justify-content: center;
    }

        .baladeContainer .placeTitle {
            margin: 0;
            height: 30%;
            display: flex;
            flex-direction: column;
            justify-content: center;
        }

    .underPlaceTitle {
        height: 60%;
        display: flex;
        flex-direction: column;
        justify-content: center;
    }

    .baladeDistance, .baladeDuration, .baladeDetails {
        width: 33.3%;
        text-align: center;
        color: var(--darkbluePC);
    }

    .downArrow {
        height: 0.9em;
    }

    .det {
        line-height: 1em;
        color: var(--darkbluePC);
    }

    .lieuxList {
        margin: 2em;
        color: var(--darkbluePC);
    }

        .lieuxList a {
            color: var(--bluePC);
            display: block;
        }

    .marginFooter {
        margin-bottom: 7em;
    }

    .leaflet-popup-tip, .leaflet-popup-content-wrapper {
      background-color: #fff; /* à varier selon la couleur du marker */
    }


</style>
