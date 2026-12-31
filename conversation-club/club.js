(() => {
 const topics = {
  daily: {label:"Vida cotidiana", question:"What is one habit that has made your life better, and why?", example:["Reading every day has made my life better.","It helps me relax and learn new things.","For example, I read for fifteen minutes before bed.","That's why reading is an important part of my routine."]},
  work: {label:"Inglés profesional", question:"How do you handle a difficult task at work?", example:["I break it down into smaller steps.","That helps me focus and avoid feeling overwhelmed.","For example, I make a short checklist before I start.","So planning makes difficult tasks easier to manage."]},
  opinions: {label:"Opiniones y debate", question:"Is it more important to make mistakes or to avoid them when learning something new?", example:["I think making mistakes is an important part of learning.","Mistakes show us what we need to improve.","For example, when I use the wrong word, feedback helps me remember the correct one.","That's why I prefer to learn from mistakes rather than avoid them."]}
 };
 const buttons = [...document.querySelectorAll(".cc-topic")];
 const question = document.getElementById("cc-question");
 const label = document.getElementById("cc-topic-label");
 const example = document.getElementById("cc-example");
 const body = document.getElementById("cc-example-body");
 const link = document.getElementById("cc-practice-link");
 if (!question || !body || !label || !example || !link) return;
 function select(key) {
  const topic=topics[key]; if(!topic) return;
  buttons.forEach(b=>{const selected=b.dataset.topic===key;b.setAttribute("aria-pressed",String(selected));b.classList.toggle("is-active",selected)});
  question.textContent=topic.question;label.textContent=topic.label+" · Speaking prompt";example.open=false;
  body.replaceChildren(...topic.example.map((sentence,i)=>{const p=document.createElement("p"),b=document.createElement("b");b.textContent=["Point:","Reason:","Example:","Point:"][i];p.append(b," "+sentence);return p}));
  link.href="https://wa.me/50575281644?text="+encodeURIComponent("Hola ERC Academy, probé la actividad de "+topic.label+" del Conversation Club y quisiera información.");
  window.ercTrack?.("club_topic_selected",{topic:key});
 }
 buttons.forEach(button=>button.addEventListener("click",()=>select(button.dataset.topic)));
 example.addEventListener("toggle",()=>{if(example.open)window.ercTrack?.("club_example_view",{topic:buttons.find(b=>b.getAttribute("aria-pressed")==="true")?.dataset.topic||"daily"})});
})();
