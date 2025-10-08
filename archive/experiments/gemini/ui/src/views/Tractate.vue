<template>
  <a href="/shas">Back to Shas</a><br/>
  <h1>Tractate id:{{ tractate}}</h1>
  <a v-if="prev" :href="'/tractate/'+prev">prev</a> | <a v-if="next" :href="'/tractate/'+next">next</a>


  <table dir="rtl" style="margin:auto;width:600px" border="1">
    <tr>
    <th>daf</th>
    <th>name</th>
    <th>1</th>
    <th>2</th>
    <th>3</th>
    <th>4</th>
    <th>5</th>
    <th>6</th>
    </tr>
    <tr v-for="row in amudim">
      <td><a href="#" style="text-decoration: none">✎</a> <a :href="'/amud/'+tractate+'-'+row.daf">{{row.daf}}</a> </td>
      <td>{{row.name}}</td>
      <td>{{row.section1}}</td>
      <td>{{row.section2}}</td>
      <td>{{row.section3}}</td>
      <td>{{row.section4}}</td>
      <td>{{row.section5}}</td>
      <td>{{row.section6}}</td>
    </tr>
  </table>

  <a v-if="prev" :href="'/tractate/'+prev">prev</a> | <a v-if="next" :href="'/tractate/'+next">next</a>

</template>

<script>
import axios from "axios";
export default {
  name: "Tractate",
  data() {
    return {
      amudim: [],
      prev:null,
      next:null
    }
  },
  computed: {
    tractate() {
      return this.$route.params.id
    }
  },
  created() {
    let path = this.$route.params.id;
    axios.get('http://127.0.0.1:8000/tractate/' + path)
        .then(response => {
          let text = response.data
          // this.$data.text.gemara = text.gemara
          // this.$data.text.rashi = text.rashi
          // this.$data.text.tosafot = text.tosafot
          // this.$data.prev = text.prev
          // this.$data.next = text.next
          console.log(text)
          this.$data.amudim = text['amudim']
          this.$data.prev = text['prev']
          this.$data.next = text['next']
        });
    // console.log(this.$route.params.id)
  }
}
</script>

<style scoped>

</style>