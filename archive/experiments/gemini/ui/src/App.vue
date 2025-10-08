<template>
  <div id="nav">
    <router-link to="/">Home</router-link> |
    <router-link to="/about">About</router-link>  |
    <router-link to="/shas">Shas</router-link> |
<!--    <router-link to="/tractate/Berakhot">Tractate</router-link> |-->
<!--    <router-link to="/amud">Amud</router-link>-->
  </div>
  <router-view/>
</template>

<style>

#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  margin-top: 60px;
}


/* latin */
@font-face {
  font-family: 'Open Sans';
  font-style: normal;
  font-weight: 300;
  src: local('Open Sans Light'), local('OpenSans-Light'), local('Open Sans Bold'), url(https://fonts.gstatic.com/s/opensans/v13/DXI1ORHCpsQm3Vp6mXoaTegdm0LZdjqr5-oayXSOefg.woff2) format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2212, U+2215, U+E0FF, U+EFFD, U+F000;
}

@font-face {
  font-family: 'Rashi';
  src: url(https://static.themercava.com/build/rashi.7aca636ebac9e459d0f480c4b1440540.eot); /* IE9 Compat Modes */
  src: url(https://static.themercava.com/build/rashi.7aca636ebac9e459d0f480c4b1440540.eot?#iefix) format('embedded-opentype'),
  url(https://static.themercava.com/build/rashi.dd0f51175e5f1da108752dc6538560a9.ttf)  format('truetype'),
  url(https://static.themercava.com/build/rashi.7ce3707d1de38f518266f099ee33f052.svg#svgFontName) format('svg'); /* Legacy iOS */
}

@font-face {
  font-family: 'Vilna';
  src: url(https://static.themercava.com/build/vilna.420769a2656d2e01154abac32144e646.eot); /* IE9 Compat Modes */
  src: url(https://static.themercava.com/build/vilna.420769a2656d2e01154abac32144e646.eot?#iefix) format('embedded-opentype'),
  url(https://static.themercava.com/build/vilna.7b123d6233b28cd0a09eda1a3e576bcc.ttf)  format('truetype'),
  url(https://static.themercava.com/build/vilna.b15116f4b66445ce4e369f7f2c3d6b18.svg#svgFontName) format('svg'); /* Legacy iOS */
}

/*@font-face {*/
/*font-family: 'FB Vilna Light';*/
/*src: url('../fonts/vilnalightwebfont.eot'); !* IE9 Compat Modes *!*/
/*src: url('../fonts/vilnalightwebfont.eot?#iefix') format('embedded-opentype'), !* IE6-IE8 *!*/
/*url('../fonts/vilnalightwebfont.ttf')  format('truetype'), !* Safari, Android, iOS *!*/
/*url('../fonts/vilnalightwebfont.svg#svgFontName') format('svg'); !* Legacy iOS *!*/
/*}*/

/*@font-face {*/
/*font-family: 'FB Vilna Regular';*/
/*src: url('../fonts/vilnaregularwebfont.eot'); !* IE9 Compat Modes *!*/
/*src: url('../fonts/vilnaregularwebfont.eot?#iefix') format('embedded-opentype'), !* IE6-IE8 *!*/
/*url('../fonts/vilnaregularwebfont.ttf')  format('truetype'), !* Safari, Android, iOS *!*/
/*url('../fonts/vilnaregularwebfont.svg#svgFontName') format('svg'); !* Legacy iOS *!*/
/*}*/

@font-face {
  font-family: 'FB Vilna Bold';
  src: url(https://static.themercava.com/build/vilnaboldwebfont.e818bd33517971e836d2a537c618a2d0.eot); /* IE9 Compat Modes */
  src: url(https://static.themercava.com/build/vilnaboldwebfont.e818bd33517971e836d2a537c618a2d0.eot?#iefix) format('embedded-opentype'),
  url(https://static.themercava.com/build/vilnaboldwebfont.886e08516276883719bba36255e59571.ttf)  format('truetype'),
  url(https://static.themercava.com/build/vilnaboldwebfont.6ccfbb91d2fe88bb467a3443a4278c2b.svg#svgFontName) format('svg'); /* Legacy iOS */
}

@font-face {
  font-family: 'Taamey Frank CLM';
  src: url(https://static.themercava.com/build/TaameyFrankCLM-Bold.11b8c7b6c3399686ab84a7d79a56ae8d.eot);
  src: url(https://static.themercava.com/build/TaameyFrankCLM-Bold.11b8c7b6c3399686ab84a7d79a56ae8d.eot?#iefix) format('embedded-opentype'),
  url(https://static.themercava.com/build/TaameyFrankCLM-Bold.048a64339e52c922f1114e1f4c19b6cf.woff) format('woff'),
  url(https://static.themercava.com/build/TaameyFrankCLM-Bold.78749b69c88df0810baf084822384a3c.ttf) format('truetype');
  font-weight: bold;
  font-style: normal;
}

@font-face {
  font-family: 'Taamey Frank CLM';
  src: url(https://static.themercava.com/build/TaameyFrankCLM-Bold-Oblique.8cb11fdd30eec53ef55daa216e2e23db.eot);
  src: url(https://static.themercava.com/build/TaameyFrankCLM-Bold-Oblique.8cb11fdd30eec53ef55daa216e2e23db.eot?#iefix) format('embedded-opentype'),
  url(https://static.themercava.com/build/TaameyFrankCLM-Bold-Oblique.22e1c4e9bf5719d8f46ff9efe7c1bbed.woff) format('woff'),
  url(https://static.themercava.com/build/TaameyFrankCLM-Bold-Oblique.daeff106a554827c559564a21e4e01c6.ttf) format('truetype');
  font-weight: bold;
  font-style: italic;
}

@font-face {
  font-family: 'Taamey Frank CLM';
  src: url(https://static.themercava.com/build/TaameyFrankCLM-Medium.e15597216033569ded734caf6c7de1b8.eot);
  src: url(https://static.themercava.com/build/TaameyFrankCLM-Medium.e15597216033569ded734caf6c7de1b8.eot?#iefix) format('embedded-opentype'),
  url(https://static.themercava.com/build/TaameyFrankCLM-Medium.2552bca80d67f2995430cb77d16f5ed5.woff) format('woff'),
  url(https://static.themercava.com/build/TaameyFrankCLM-Medium.6e0e703a5f77eb34d94554334baebfa3.ttf) format('truetype');
  font-weight: 500;
  font-style: normal;
}

@font-face {
  font-family: 'Taamey Frank CLM';
  src: url(https://static.themercava.com/build/TaameyFrankCLM-MediumOblique.a8d531382e428ed86bb15f23d7822e59.eot);
  src: url(https://static.themercava.com/build/TaameyFrankCLM-MediumOblique.a8d531382e428ed86bb15f23d7822e59.eot?#iefix) format('embedded-opentype'),
  url(https://static.themercava.com/build/TaameyFrankCLM-MediumOblique.5392cd7c83b56059766e76189b915620.woff) format('woff'),
  url(https://static.themercava.com/build/TaameyFrankCLM-MediumOblique.07bf43b6a9e851e315c1401f696328e5.ttf) format('truetype');
  font-weight: 500;
  font-style: italic;
}

@font-face {
  font-family: 'Mekorot-Rashi';
  src: url(https://static.themercava.com/build/Mekorot-Rashi.ada4934756cfefa4f91308ed61a78328.ttf) format('truetype');
  /* src: url('../fonts/Mekorot-Rashi.eot');
  src: url('../fonts/Mekorot-Rashi.eot?#iefix') format('embedded-opentype'),
    url('../fonts/Mekorot-Rashi.woff') format('woff'),
    url('../fonts/Mekorot-Rashi.ttf') format('truetype'); */
  font-weight: 500;
  font-style: normal;
}

/*@font-face {*/
/*font-family: 'FB Tamlil Light';*/
/*src: url('../fonts/tamlil-lightwebfont.eot'); !* IE9 Compat Modes *!*/
/*src: url('../fonts/tamlil-lightwebfont.eot?#iefix') format('embedded-opentype'), !* IE6-IE8 *!*/
/*url('../fonts/tamlil-lightwebfont.ttf')  format('truetype'), !* Safari, Android, iOS *!*/
/*url('../fonts/tamlil-lightwebfont.svg#svgFontName') format('svg'); !* Legacy iOS *!*/
/*}*/

/*@font-face {*/
/*font-family: 'FB Tamlil Regular';*/
/*src: url('../fonts/tamlil-regularwebfont.eot'); !* IE9 Compat Modes *!*/
/*src: url('../fonts/tamlil-regularwebfont.eot?#iefix') format('embedded-opentype'), !* IE6-IE8 *!*/
/*url('../fonts/tamlil-regularwebfont.ttf')  format('truetype'), !* Safari, Android, iOS *!*/
/*url('../fonts/tamlil-regularwebfont.svg#svgFontName') format('svg'); !* Legacy iOS *!*/
/*}*/

/*@font-face {*/
/*font-family: 'FB Tamlil Medium';*/
/*src: url('../fonts/tamlil-mediumwebfont.eot'); !* IE9 Compat Modes *!*/
/*src: url('../fonts/tamlil-mediumwebfont.eot?#iefix') format('embedded-opentype'), !* IE6-IE8 *!*/
/*url('../fonts/tamlil-mediumwebfont.ttf')  format('truetype'), !* Safari, Android, iOS *!*/
/*url('../fonts/tamlil-mediumwebfont.svg#svgFontName') format('svg'); !* Legacy iOS *!*/
/*}*/

/*@font-face {*/
/*font-family: 'FB Tamlil Bold';*/
/*src: url('../fonts/tamlil-boldwebfont.eot'); !* IE9 Compat Modes *!*/
/*src: url('../fonts/tamlil-boldwebfont.eot?#iefix') format('embedded-opentype'), !* IE6-IE8 *!*/
/*url('../fonts/tamlil-boldwebfont.ttf')  format('truetype'), !* Safari, Android, iOS *!*/
/*url('../fonts/tamlil-boldwebfont.svg#svgFontName') format('svg'); !* Legacy iOS *!*/
/*}*/


</style>
