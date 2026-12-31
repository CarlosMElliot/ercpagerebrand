/* Approved original ERC media only. Upload MP4 with licensed/original audio (or silent),
   a poster and optional captions to assets/videos; add metadata here. No TikTok embed loads automatically. */
window.ERC_VIDEOS = [];
(function(){
 const grid=document.getElementById('erc-video-grid');if(!grid||!window.ERC_VIDEOS.length)return;
 for(const item of window.ERC_VIDEOS){
  if(!/^\/assets\/videos\/[\w.-]+\.mp4$/.test(item.src)||!item.title)continue;
  const article=document.createElement('article'),v=document.createElement('video'),h=document.createElement('h3');
  v.controls=true;v.playsInline=true;v.preload='none';v.src=item.src;if(item.poster&&/^\/assets\/videos\/[\w.-]+\.(webp|jpg|png)$/.test(item.poster))v.poster=item.poster;
  if(item.captions&&/^\/assets\/videos\/[\w.-]+\.vtt$/.test(item.captions)){const tr=document.createElement('track');tr.kind='captions';tr.src=item.captions;tr.srclang=item.lang||'es';tr.label=item.lang==='en'?'English':'Español';v.append(tr)}
  v.addEventListener('play',()=>window.ercTrack?.('erc_video_play',{video_id:item.id||'erc_video'}),{once:true});h.textContent=item.title;article.append(v,h);grid.append(article);
 }grid.hidden=!grid.children.length;
})();
