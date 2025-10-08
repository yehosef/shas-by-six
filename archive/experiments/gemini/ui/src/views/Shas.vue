<template>

  <div class="shas_container">
    <div class="seder" v-for="(tractates, seder) in shas">
      <h1>{{ seder }}</h1>
      <div>
<!--        todo - add working button-->
        <div class="button" v-for="t in tractates">
          <a v-bind:href="'/tractate/'+t.tractate">{{t.tractate}}</a>
        </div>

      </div>
    </div>
  </div>

</template>
<script>

import axios from "axios";


export default {
  name: "Shas",
  data() {
    return {
      shas: {}
    }
  },
  created() {
    axios.get('http://127.0.0.1:8000/tractates')
        .then(response=>{
          let text = response.data
          this.$data.shas = text
          console.log (text)
        });
    // console.log(this.$route.params.id)
  }
}


</script>
<style scoped>

.shas_container {
  margin: auto;
  width: 600px;
}
.seder {
  clear: both;
}
.button {
  border: black solid 1px;
  margin: 5px;
  width: 150px;
padding:10px;
  float:left;
}


* {
  font: 14px "HebrewInEnglish Serif Font", adobe-garamond-pro, "Crimson Text", Georgia, "Times New Roman", serif;
}

</style>