import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const safe=s=>s.replace(/<\/script/gi,'<\\/script');
const news='window.AVAI_NEWS='+JSON.stringify(JSON.parse(read('public/current-affairs.json')))+';';
const icon='data:image/svg+xml;base64,'+fs.readFileSync('public/favicon.svg').toString('base64');
let html=read('public/index.html').replace('href="favicon.svg"','href="'+icon+'"').replace('<link rel="stylesheet" href="styles.css">',()=>'<style>'+read('public/styles.css')+'</style>').replace('<script src="questions.js"></script>',()=>'<script>'+safe(news)+'</script><script src="questions.js"></script>').replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>'<script>'+safe(read('public/'+name))+'</script>');
fs.writeFileSync(process.argv[2]||'Avai-Mentor-Edition.html',html);
