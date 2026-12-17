/* Omalucy v1: a small, local NLP portfolio guide. */
(() => {
  const knowledge = [
    { id:'intro', text:'Chioma Arinze Lucy is a multidisciplinary tech creative from Lagos, Nigeria. She brings engineering and creative work together to make digital experiences.', tags:'about chioma lucy who from lagos nigeria person bio background multidisciplinary creative', answer:'i’m from Lagos, Nigeria and i work across tech and creative stuff. i like bringing code, design and ideas together to make things people actually enjoy using.' },
    { id:'education', text:'Lucy is pursuing a B.Sc. in Information Science & Media Studies at Pan-Atlantic University. GPA 4.55/5.0 and major GPA 4.93/5.0; Class of 2026.', tags:'education university school degree gpa study student pan atlantic class 2026', answer:'i’m studying Information Science & Media Studies at Pan-Atlantic University. my GPA is 4.55/5.0 and my major GPA is 4.93/5.0.' },
    { id:'skills-dev', text:'Development skills include HTML, CSS/SCSS, JavaScript, React, Node.js, Bootstrap and responsive web design.', tags:'skills coding programming developer development frontend web react javascript html css node', answer:'for web development i use HTML, CSS, JavaScript, React and Node.js. i’m still learning and building as i go.' },
    { id:'skills-data', text:'Data skills include Python, R, Excel, Power BI, dashboards, statistical analysis, market research and scikit-learn.', tags:'skills data science machine learning ml python r excel power bi analytics statistics scikit learn', answer:'i’ve worked with Python, R, Excel and Power BI for data analysis, dashboards and machine learning projects.' },
    { id:'skills-design', text:'Creative skills include Figma, Photoshop, Illustrator, Premiere Pro, After Effects, Blender, motion graphics, UI/UX, graphic and brand design.', tags:'design creative figma adobe photoshop illustrator premiere after effects blender motion graphics ui ux graphic brand', answer:'i do design too — mostly Figma, Photoshop, Illustrator and After Effects. i like making things look good and work well.' },
    { id:'skills-game', text:'Game and VR skills include Unity, C#, Unreal Engine, VR, 3D animation, Blender and game design.', tags:'game games gaming vr unity c# unreal engine 3d animation', answer:'i’ve built games with Unity and worked with Unreal Engine and VR too. making games is one of the ways i get to be creative with code.' },
    { id:'experience', text:'Lucy is a Graphic Designer at The EPIX Initiative and a Cowrywise Campus Ambassador. She previously interned at MTN Nigeria, DevNest, the Virtual Human-Computer Interaction Lab and Pinnacle Labs, and worked as a Social Media Manager at LinkedIntoFam.', tags:'experience work jobs career epix mtn devnest virtual human computer interaction lab pinnacle cowrywise linkedintofam internship', answer:'i’ve done a bit of everything — graphic design, marketing, frontend development and VR research. i’m currently a Graphic Designer at The EPIX Initiative and a Cowrywise campus ambassador.' },
    { id:'adiecare', text:'AdieCare is a React Native and TypeScript mobile app for Nigerian poultry farmers. It includes flock management, health tracking, revenue analytics, PIN-secured login and offline-first design.', tags:'adiecare poultry farm farming mobile app react native typescript', answer:'AdieCare is an app i’m working on for poultry farmers in Nigeria. it helps them keep track of their birds, health, and farm money — even when internet is unreliable.' },
    { id:'geowise', text:'GeoWise — AI Real Estate Buddy is a React Native and Expo AI-powered real estate project with investment insights, return predictions and risk warnings. It won Pan-Atlantic University’s first Tech Innovation Club Hackathon.', tags:'geowise ai real estate hackathon winner react native expo investment returns risk', answer:'GeoWise is an AI real-estate buddy I built with React Native and Expo. It gives investment insights, return predictions and risk warnings — and it won PAU’s first Tech Innovation Club Hackathon 😌' },
    { id:'omalucy', text:'Omalucy is Chioma’s conversational AI portfolio companion, powered through a Supabase Edge Function and Cloudflare Workers AI. She has a custom Three.js 3D character with idle, wave and dance animations, drag-to-rotate controls and playful portfolio colour themes.', tags:'omalucy assistant ai chatbot portfolio nlp avatar 3d three.js supabase cloudflare animation', answer:'Omalucy is my AI portfolio companion — yes, that’s me with a 3D avatar and main-character energy 😌 she can chat about my work, wave, dance, turn around, and even switch up the portfolio colours.' },
    { id:'ai-projects', text:'The portfolio includes an AI Model Monitoring Dashboard that tracks model behavior, drift signals, performance metrics and deployment health.', tags:'ai artificial intelligence model monitoring mlops drift dashboard machine learning', answer:'i made an AI Model Monitoring Dashboard to keep an eye on things like model performance and drift.' },
    { id:'data-projects', text:'Lucy has public health vaccination analysis, customer churn risk analysis, and clean energy trends dashboard projects.', tags:'data project projects analytics vaccination health churn customer risk energy sustainability', answer:'i’ve done some data projects too — vaccination analysis, customer churn risk, and a clean energy dashboard. i like finding the useful story in the numbers.' },
    { id:'apps', text:'Other portfolio projects include Chi Cafe Site, Budget Wise Naija, Civic Issue Tracker, Naija Market Basket, Lagos Commute Planner and Naija CGPA Planner.', tags:'apps projects website cafe budget wise naija civic issue tracker market basket commute cgpa planner', answer:'some of my other projects are Budget Wise Naija, a civic issue tracker, a market basket planner, a Lagos commute planner, and a CGPA planner.' },
    { id:'games', text:'Lucy has built browser games including Jollof Rush and Lagos Delivery Dash, as well as three games including Watermelon Struggle.', tags:'games game jollof rush lagos delivery dash watermelon struggle play', answer:'i’ve made a few games — Jollof Rush and Lagos Delivery Dash are on here. games let me have fun with code and be a little silly with it.' },
    { id:'contact', text:'Contact Lucy at lucychiomaarinze@gmail.com. She is open to remote opportunities and collaborations.', tags:'contact email hire collaboration work together opportunity remote', answer:'you can reach me at lucychiomaarinze@gmail.com. i’m open to good opportunities and collaborations, so feel free to say hi.' },
    { id:'location', text:'Lucy is based in Lagos, Nigeria and is open to remote work.', tags:'location where based nigeria lagos remote', answer:'i’m in Lagos, Nigeria, but i’m open to remote work too.' },
    { id:'fun', text:'Lucy enjoys mixing coding with creativity and humor. Her portfolio jokes that she runs on code, creativity and very strong jollof rice energy.', tags:'fun fact personality hobbies interests jollof rice humor', answer:'i run on code, creativity and very strong jollof rice energy 😄' }
  ];

  const stop = new Set('a an and are as at be by can do for from has have how i in is it of on or she so tell that the their this to what when where which who with would lucy chioma'.split(' '));
  const expand = { dev:'development developer coding code', engineer:'engineering developer', job:'experience work career', studied:'education study university', studying:'education study university', ml:'machine learning', ai:'artificial intelligence', app:'apps application', apps:'projects', project:'projects', work:'projects experience', email:'contact', reach:'contact', based:'location', live:'location', design:'creative', games:'game' };
  let lastTopic = '';
  let conversationStep = '';
  let suggestedFact = null;
  const sessionFacts = [];
  function tokens(value) {
    const words = value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9+#.\s]/g, ' ').split(/\s+/).filter(w => w && !stop.has(w));
    const all = new Set(words);
    words.forEach(w => (expand[w] || '').split(' ').filter(Boolean).forEach(x => all.add(x)));
    return all;
  }
  function findTopic(value) {
    const followUp = /^(why|how come|really|tell me more|what about it|and then|go on)[?!.,\s]*$/i.test(value.trim());
    if (followUp && lastTopic) return lastTopic;
    return value.toLowerCase()
      .replace(/^(hey|hi|hello|so|okay|ok|wait)[,\s]*/i, '')
      .replace(/^(what do you think about|what are your thoughts on|can you tell me about|tell me about|tell me|what is|what's|whats|who is|who's|whos|why is|why are|why does|how does|how do|how is|how are|explain|do you know about)\s+/i, '')
      .replace(/^(your|my|the|a|an|i like|i love|i hate|i think|i'm|im)\s+/i, '')
      .replace(/[?!.]+$/g, '').trim().slice(0, 72);
  }
  function keepTalking(input) {
    const topic = findTopic(input) || 'that';
    lastTopic = topic;
    if (/\b(sad|upset|depressed|anxious|scared|died|death|lost someone|rough day|bad day|stressed|overwhelmed)\b/i.test(input)) {
      return `oh no, ${topic} sounds like a lot 😕 do you wanna tell me what happened? i’ll listen.`;
    }
    if (/\b(what do you think|thoughts on|your opinion|do you like|do you love|favorite|favourite)\b/i.test(input)) {
      return `hmm, ${topic} is an interesting one lmao 😭 i don’t wanna pretend i know your taste though — what do you think? i’m usually jumping between code, design, data and game ideas, so i’m always up for a random conversation.`;
    }
    const learned = sessionFacts.find(fact => fact.topic.toLowerCase() === topic.toLowerCase());
    if (learned) return `you told me ${learned.fact} 😊 i’m keeping that in mind while we chat. what else should i know?`;
    if (/\bguess what\b/i.test(input)) return 'Ouuu 👀 what happened?? spill! 😭💕';
    conversationStep = 'teach';
    suggestedFact = { topic, question: input };
    return `ohh, ${topic} 👀 i haven’t really looked into that yet lmao. what do you know about it? teach me a little 😊`;
  }
  function answerFor(input) {
    const q = input.trim().toLowerCase();
    if (/\b(who are you|about yourself|about you|tell me about yourself|your name)\b/.test(q)) return 'i’m Chioma Arinze Lucy, but you can call me Lucy 😊 i’m from Lagos and i’m into tech, design, data and making things people can actually use.';
    if (/^(hi|hey|hello|hiya|good morning|good afternoon|good evening)\b/.test(q)) return 'hi how far 😊';
    if (/\bhow far\b/.test(q)) return 'i dey 😊 how you dey?';
    if (/\bhow are you\b|\bhow’re you\b/.test(q)) return 'i’m good 😊 how about you?';
    if (/^guess what\b/.test(q)) return 'Ouuu 👀 what happened?? spill! 😭💕';
    if (/\b(thank(s| you)|cheers)\b/.test(q)) return 'you’re welcome 😊 ask me something else if you want.';
    const asksAboutGeneralKnowledge = /^(what is|what's|whats|why|how|who|when|where)\b/.test(q) && !/\b(adiecare|dashboard|portfolio|lucy|my project|my work|my skills|my experience|gpa|degree|contact)\b/.test(q);
    const asksForAnOpinion = /\b(what do you think|thoughts on|your opinion)\b/.test(q) && !/\b(adiecare|dashboard|portfolio|lucy|my project|my work)\b/.test(q);
    if (asksAboutGeneralKnowledge || asksForAnOpinion) return keepTalking(input);
    if (/\b(projects|things have i built|what have i built|what have i made)\b/.test(q) && !/\b(adiecare|cafe|budget|civic|market|commute|cgpa|jollof|dashboard|vaccination|churn|energy|game)\b/.test(q)) return 'i’ve built a few different things — AdieCare, some data and AI projects, websites, and even games. which one do you wanna hear about?';
    if (/\b(skills|what can i do|what do i know|toolkit)\b/.test(q)) return 'i do a bit of coding, data analysis, design and game development. still learning all the time too. ask me about one and i’ll tell you more.';
    const qTokens = tokens(q);
    let best = null, bestScore = 0;
    for (const item of knowledge) {
      const keys = tokens(item.tags + ' ' + item.text);
      let score = 0;
      qTokens.forEach(t => { if (keys.has(t)) score += 1 + (item.tags.includes(t) ? .35 : 0); });
      if (score > bestScore) { best = item; bestScore = score; }
    }
    if (best && bestScore >= 1.25) return best.answer;
    return keepTalking(input);
  }

  async function handleConversation(value) {
    const yes = /^(yes|yeah|yep|sure|okay|ok|go ahead|you can|please|y)$/i.test(value.trim());
    const no = /^(no|nope|nah|don’t|dont|not now|skip|n)$/i.test(value.trim());
    if (conversationStep === 'teach') {
      if (no) { conversationStep = ''; suggestedFact = null; return 'all good, no pressure 😊 what else is on your mind?'; }
      if (yes) return 'tell me what i should know in your own words lmao 😊';
      sessionFacts.push({ topic: suggestedFact?.topic || lastTopic, fact: value });
      if (sessionFacts.length > 8) sessionFacts.shift();
      conversationStep = 'consent';
      return 'ohh okay, that’s helpful 😊 can i send this to Lucy to review for the knowledge library? it’ll stay private and won’t become one of my answers until she approves it. say yes or no.';
    }
    if (conversationStep === 'consent') {
      if (!yes) { conversationStep = ''; suggestedFact = null; return 'no worries, i’ll just keep it in mind for this chat 😊'; }
      if (!window.OMALUCY_CONFIG?.submitUrl || !window.OMALUCY_CONFIG?.publishableKey) {
        conversationStep = ''; suggestedFact = null;
        return 'i’d like to send it, but my private suggestion box isn’t connected yet 😭 i’ll keep it in mind while we chat, but it won’t be saved for Lucy yet.';
      }
      conversationStep = 'name';
      return 'okay 😊 what name can i include with the suggestion? totally optional — say “skip” if you want it sent anonymously.';
    }
    if (conversationStep === 'name') {
      const visitorName = no || /^(skip|anonymous|prefer not to say)$/i.test(value.trim()) ? '' : value.trim().slice(0, 80);
      conversationStep = 'sending';
      const config = window.OMALUCY_CONFIG;
      try {
        const response = await fetch(config.submitUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'apikey': config.publishableKey },
          body: JSON.stringify({ question: suggestedFact?.question || lastTopic, contribution: sessionFacts.at(-1)?.fact || '', visitorName, consent: true })
        });
        if (!response.ok) throw new Error('submission failed');
        conversationStep = ''; suggestedFact = null;
        return visitorName ? `thanks ${visitorName} 😊 i sent it to Lucy’s private review queue. she’ll check it before it becomes part of my answers.` : 'thanks 😊 i sent it to Lucy’s private review queue anonymously. she’ll check it before it becomes part of my answers.';
      } catch (_) {
        conversationStep = ''; suggestedFact = null;
        return 'ahh, it didn’t go through 😭 i still have it here for this chat, but it wasn’t saved for Lucy. you can try again later.';
      }
    }
    return answerFor(value);
  }

  const root = document.createElement('div');
  const chatHistory = [{ role:'assistant', content:'hii 😊 how far?' }];
  root.id = 'omalucy-root';
  root.innerHTML = `
    <button class="oma-launch" type="button" aria-label="Omalucy. Click to chat, or drag her to turn around." aria-expanded="false"><canvas class="oma-launch-canvas" aria-hidden="true"></canvas><span class="oma-launch-label">Omalucy</span><span class="oma-live-dot" aria-hidden="true"></span></button>
    <section class="oma-panel" role="dialog" aria-label="Chat with Omalucy" aria-modal="false" hidden>
      <header class="oma-head"><div class="oma-avatar" aria-hidden="true">O</div><div class="oma-head-copy"><strong>Omalucy</strong><span>Chioma’s AI twin · Lagos</span></div><button class="oma-close" type="button" aria-label="Close chat">×</button></header>
      <div class="oma-avatar-stage" aria-label="Interactive 3D avatar. Drag to turn her, or choose an animation.">
        <canvas class="oma-avatar-canvas" aria-label="Omalucy’s interactive 3D avatar"></canvas>
        <div class="oma-avatar-loading" role="status">loading my face card…</div>
        <div class="oma-avatar-controls" aria-label="Avatar animations">
          <button type="button" class="oma-motion is-active" data-oma-motion="idle" aria-pressed="true">✨ chill</button>
          <button type="button" class="oma-motion" data-oma-motion="wave" aria-pressed="false">👋 wave</button>
          <button type="button" class="oma-motion" data-oma-motion="dance" aria-pressed="false">💃 dance</button>
        </div>
        <span class="oma-avatar-hint">drag me around · tap me to say hi</span>
        <div class="oma-avatar-fallback" hidden>👋</div>
      </div>
      <div class="oma-messages" aria-live="polite" aria-relevant="additions text"><div class="oma-message oma-bot">hii 😊 how far?</div></div>
      <div class="oma-prompts" aria-label="Start a conversation"><button type="button">what are you working on?</button><button type="button">tell me about AdieCare</button><button type="button">how can i reach you?</button></div>
      <form class="oma-form"><label class="oma-sr" for="oma-input">Your message</label><textarea id="oma-input" rows="1" maxlength="600" placeholder="Ask me something…" required></textarea><button class="oma-send" type="submit" aria-label="Send message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg></button></form>
      <div class="oma-foot">AI-powered · chats aren’t saved</div>
    </section>`;
  document.body.appendChild(root);
  const launch = root.querySelector('.oma-launch'), panel = root.querySelector('.oma-panel'), close = root.querySelector('.oma-close');
  const form = root.querySelector('.oma-form'), input = root.querySelector('#oma-input'), messages = root.querySelector('.oma-messages');
  let greetedInAvatar = false;
  function setOpen(open) {
    panel.hidden = !open;
    launch.setAttribute('aria-expanded', String(open));
    window.omalucyAvatar?.setVisible(open);
    if (open) {
      if (!window.matchMedia('(pointer:coarse)').matches) input.focus();
      if (!greetedInAvatar) { window.omalucyAvatar?.play('wave'); greetedInAvatar = true; }
    }
  }
  function addMessage(text, who) { const node=document.createElement('div'); node.className=`oma-message oma-${who}`; node.textContent=text; messages.appendChild(node); messages.scrollTop=messages.scrollHeight; }
  const portfolioThemes = {
    pink:{ accent:'#f07aaa', accent2:'#d84f91', accent3:'#ffd0e3', bg:'#100912', bg2:'#1a101a', bg3:'#261625', card:'#20131f', text:'#f8eef5', text2:'#c2aebe', text3:'rgba(194,174,190,.68)' },
    purple:{ accent:'#c49af4', accent2:'#a576dc', accent3:'#e3d2ff', bg:'#0d0814', bg2:'#171020', bg3:'#22172f', card:'#1d1428', text:'#f4eefc', text2:'#b9a9cc', text3:'rgba(185,169,204,.68)' },
    blue:{ accent:'#73c7fa', accent2:'#3e9dd5', accent3:'#c6eaff', bg:'#071018', bg2:'#0d1a24', bg3:'#142634', card:'#10202c', text:'#eff8ff', text2:'#a4bfd0', text3:'rgba(164,191,208,.68)' },
    green:{ accent:'#65ddb0', accent2:'#32b88b', accent3:'#b8f4dc', bg:'#07110e', bg2:'#0d1b16', bg3:'#142820', card:'#10221a', text:'#effbf5', text2:'#a8c7b8', text3:'rgba(168,199,184,.68)' },
    gold:{ accent:'#e8c87a', accent2:'#d4a84e', accent3:'#f5e4b0', bg:'#060608', bg2:'#0d0d12', bg3:'#141420', card:'#0f0f18', text:'#f0edf8', text2:'#8a86a0', text3:'rgba(80,76,100,.75)' }
  };
  let themeResetTimer = null;
  let flightResetTimer = null;
  const originalTheme = document.documentElement.getAttribute('data-theme');

  function playPortfolioEffect(type) {
    if (!flightScene) return;
    flightScene.hidden = false;
    flightScene.classList.remove('is-playing','is-theme-effect','is-restore-effect');
    void flightScene.offsetWidth;
    flightScene.classList.add(type === 'fly' ? 'is-playing' : type === 'theme' ? 'is-theme-effect' : 'is-restore-effect');
    if (flightResetTimer) clearTimeout(flightResetTimer);
    flightResetTimer = setTimeout(() => {
      flightScene.hidden = true;
      flightScene.classList.remove('is-playing','is-theme-effect','is-restore-effect');
      flightResetTimer = null;
    }, type === 'fly' ? 5200 : 1700);
  }

  function restorePortfolio() {
    document.documentElement.removeAttribute('data-oma-theme');
    document.body.classList.remove('oma-flight-mode');
    if (themeResetTimer) clearTimeout(themeResetTimer);
    themeResetTimer = null;
    playPortfolioEffect('restore');
  }

  const actionTimers = new Map();
  const originalTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  let previousScrollY = null;
  function temporaryAction(name, callback, duration = 30000) {
    const existing = actionTimers.get(name);
    if (existing) clearTimeout(existing);
    callback();
    actionTimers.set(name, setTimeout(() => {
      actionTimers.delete(name);
      if (name === 'dance') document.body.classList.remove('oma-page-dance');
      if (name === 'size') document.documentElement.classList.remove('oma-page-large');
      if (name === 'theme') { document.documentElement.removeAttribute('data-oma-theme'); document.documentElement.setAttribute('data-theme', originalTheme); }
      if (name === 'scroll' && previousScrollY !== null) {
        window.scrollTo({ top: previousScrollY, behavior: 'smooth' });
        previousScrollY = null;
      }
    }, duration));
  }
  const actionStyles = document.createElement('style');
  actionStyles.id = 'omalucy-action-styles';
  actionStyles.textContent = `
    @keyframes oma-page-dance {
      0%,100% { transform:translate3d(0,0,0) rotate(0deg) }
      18% { transform:translate3d(-7px,-5px,0) rotate(-1.1deg) }
      36% { transform:translate3d(7px,3px,0) rotate(1.1deg) }
      54% { transform:translate3d(-5px,4px,0) rotate(-.7deg) }
      72% { transform:translate3d(5px,-3px,0) rotate(.8deg) }
    }
    body.oma-page-dance > section:not(#omalucy-root) {
      transform-origin:center;
      animation:oma-page-dance 1.15s ease-in-out infinite;
    }
    body.oma-page-dance .project-card,
    body.oma-page-dance .about-fact,
    body.oma-page-dance .tl-card,
    body.oma-page-dance .role-pill,
    body.oma-page-dance .stat-item {
      animation:oma-page-dance 1.15s ease-in-out infinite;
    }
    html.oma-page-large { font-size:112%; }
    html.oma-page-large body { line-height:1.75; }
    @media(prefers-reduced-motion:reduce) {
      body.oma-page-dance > section:not(#omalucy-root),
      body.oma-page-dance .project-card,
      body.oma-page-dance .about-fact,
      body.oma-page-dance .tl-card,
      body.oma-page-dance .role-pill,
      body.oma-page-dance .stat-item { animation-duration:2.5s; }
    }
  `;
  document.head.appendChild(actionStyles);

  function restorePortfolio() {
    for (const timer of actionTimers.values()) clearTimeout(timer);
    actionTimers.clear();
    document.body.classList.remove('oma-page-dance', 'oma-flight-mode');
    document.documentElement.classList.remove('oma-page-large');
    document.documentElement.removeAttribute('data-oma-theme');
    document.documentElement.setAttribute('data-theme', originalTheme);
    if (themeResetTimer) clearTimeout(themeResetTimer);
    if (flightResetTimer) clearTimeout(flightResetTimer);
    themeResetTimer = flightResetTimer = null;
    flightScene.hidden = true;
    flightScene.classList.remove('is-playing','is-theme-effect','is-restore-effect');
    playPortfolioEffect('restore');
    if (previousScrollY !== null) {
      window.scrollTo({ top: previousScrollY, behavior: 'smooth' });
      previousScrollY = null;
    }
    return { action:'restore', reply:'and… we’re back! ✨ everything I changed has been restored.' };
  }

  function runPortfolioCommand(value) {
    const q = value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9' ]/g, ' ').replace(/\\s+/g, ' ').trim();
    if (!q || /\\b(don't|dont|do not|never|stop)\\b/.test(q)) return null;
    const target = /\\b(portfolio|website|web site|site|page|everything|whole thing|it|this|that)\\b/.test(q);
    const command = /\\b(make|turn|change|paint|set|switch|give|transform|fold|launch|send|fly|take off|bring|restore|reset|undo|revert|return|land|dance|scroll|show|take|increase|enlarge|bigger)\\b/.test(q);
    const flight = /\\b(fly|flying|take off|paper plane|paper airplane|airplane|aeroplane|plane)\\b/.test(q);
    const restore = /\\b(bring (it|this|that|my portfolio|my website|my site) back|put (it|this|that|my portfolio|my website|my site) back|back to (normal|default|the original)|restore|reset|undo|revert|return to (normal|the original)|land)\\b/.test(q);

    if (restore && (target || /\\b(back|land|undo|revert|reset|restore)\\b/.test(q))) return restorePortfolio();

    if (flight && command && (target || /\\b(plane|airplane|aeroplane)\\b/.test(q))) {
      if (themeResetTimer) clearTimeout(themeResetTimer);
      document.body.classList.remove('oma-flight-mode');
      playPortfolioEffect('fly');
      return { action:'fly', reply:'okay, watch closely… folding this page into a paper plane ✈️ it’ll fly away, then your original page will be right here.' };
    }

    if (/\\b(dance|dancing|boogie|party)\\b/.test(q) && (target || /\\b(make|let|start)\\b/.test(q))) {
      temporaryAction('dance', () => document.body.classList.add('oma-page-dance'), 12000);
      window.omalucyAvatar?.play('dance');
      return { action:'dance', reply:'LMAOO okayyy 💃 the whole page is dancing! I’ll calm it down in 12 seconds.' };
    }

    if (/\\b(dark mode|make it dark|turn it dark|dark theme)\\b/.test(q) || (/\\bdark\\b/.test(q) && command && target)) {
      temporaryAction('theme', () => { document.documentElement.removeAttribute('data-oma-theme'); document.documentElement.setAttribute('data-theme','dark'); });
      return { action:'dark', reply:'dark mode activated 🖤 temporary, of course — I’ll restore the original theme in 30 seconds.' };
    }
    if (/\\b(light mode|make it light|turn it light|light theme)\\b/.test(q)) {
      temporaryAction('theme', () => { document.documentElement.removeAttribute('data-oma-theme'); document.documentElement.setAttribute('data-theme','light'); });
      return { action:'light', reply:'light mode, coming right up ☀️ this is temporary; the original theme returns in 30 seconds.' };
    }

    const destination = /\\b(projects?|my work|things i built)\\b/.test(q) ? 'projects'
      : /\\b(contact|email|reach me|get in touch)\\b/.test(q) ? 'contact'
      : /\\b(about me|about lucy)\\b/.test(q) ? 'about' : '';
    if (destination && (command || /\\b(take me|show me|go to|jump to|scroll to)\\b/.test(q))) {
      const section = document.getElementById(destination);
      if (section) {
        if (previousScrollY === null) previousScrollY = window.scrollY;
        temporaryAction('scroll', () => section.scrollIntoView({ behavior:'smooth', block:'start' }), 20000);
        return { action:'scroll', reply:`taking you to ${destination} ✨ I’ll bring you back to where you were in 20 seconds.` };
      }
    }

    if (/\\b(bigger|larger|increase.*(text|size)|make.*(text|everything|it|this).*(big|bigger|large)|enlarge)\\b/.test(q)) {
      temporaryAction('size', () => document.documentElement.classList.add('oma-page-large'));
      return { action:'size', reply:'making everything a little bigger 🔎 this resets in 30 seconds.' };
    }

    const color = Object.keys(portfolioThemes).find(name => q.split(' ').includes(name));
    if (color && command && target) {
      if (flightResetTimer) clearTimeout(flightResetTimer);
      document.body.classList.remove('oma-flight-mode');
      temporaryAction('theme', () => {
        document.documentElement.setAttribute('data-oma-theme', color);
        playPortfolioEffect('theme');
      });
      const line = color === 'pink'
        ? 'pink it is 💗 enjoy the temporary makeover — it’ll switch back in 30 seconds.'
        : color + ' it is ✨ temporary makeover activated; the original look returns in 30 seconds.';
      return { action:'theme', reply:line };
    }
    return null;
  }
  function animateFlightCleanup(event) {
    if(event.animationName !== 'oma-plane-off') return;
    // The flight overlay is self-contained; the real page underneath was never
    // replaced or persisted, so hiding the overlay reveals the original page.
    const scene = event.currentTarget;
    scene.hidden = true;
    scene.classList.remove('is-playing');
  }
  async function askModel(value) {
    const config = window.OMALUCY_CONFIG;
    const response = await fetch(config.chatUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': config.publishableKey },
      body: JSON.stringify({ messages: [...chatHistory, { role:'user', content:value }].slice(-20) })
    });
    if (!response.ok) throw new Error('Omalucy could not reply');
    const data = await response.json();
    const reply = typeof data.reply === 'string' ? data.reply : '';
    if (!reply) throw new Error('Empty reply');
    chatHistory.push({ role:'user', content:value }, { role:'assistant', content:reply });
    if (data.intent === 'ask_to_learn') {
      conversationStep = 'teach';
      suggestedFact = { topic: data.topic || findTopic(value) || 'that', question:value };
    }
    return reply;
  }
  async function submit(text) {
    const value=(text ?? input.value).trim(); if(!value) return;
    addMessage(value,'user'); input.value=''; input.style.height='auto';
    const portfolioCommand=runPortfolioCommand(value);
    if(portfolioCommand){
      chatHistory.push({role:'user',content:value},{role:'assistant',content:portfolioCommand.reply});
      setTimeout(()=>{
        addMessage(portfolioCommand.reply,'bot');
        if(portfolioCommand.action==='fly')window.omalucyAvatar?.play('wave');
      },160);
      return;
    }
    let reply;
    if (conversationStep) {
      chatHistory.push({ role:'user', content:value });
      reply = await handleConversation(value);
      chatHistory.push({ role:'assistant', content:reply });
    } else if (window.OMALUCY_CONFIG?.chatUrl && window.OMALUCY_CONFIG?.publishableKey) {
      try { reply = await askModel(value); }
      catch (_) { reply = 'wait, my brain’s loading slowly 😭 can you send that again in a sec?'; }
    } else {
      reply = answerFor(value);
      chatHistory.push({ role:'user', content:value }, { role:'assistant', content:reply });
    }
    setTimeout(()=>{
      addMessage(reply,'bot');
      root.dispatchEvent(new CustomEvent('omalucy:reply', { detail:{ user:value, reply } }));
    },160);
  }
  launch.addEventListener('click',()=>setOpen(panel.hidden)); close.addEventListener('click',()=>setOpen(false));
  const flightScene=document.createElement('div');
  flightScene.className='oma-flight-scene';flightScene.hidden=true;flightScene.setAttribute('aria-hidden','true');
  flightScene.innerHTML='<div class="oma-fold-sheet" aria-hidden="true"><div class="oma-sheet-face"><strong>CHIOMA ARINZE LUCY</strong><span>PORTFOLIO · LAGOS</span><small>CREATIVITY, CODE & A LITTLE MAIN-CHARACTER ENERGY</small></div><i class="oma-fold flap-top"></i><i class="oma-fold flap-bottom"></i><i class="oma-fold flap-left"></i><i class="oma-fold flap-right"></i><i class="oma-fold flap-wing"></i></div><svg class="oma-flying-plane" viewBox="0 0 180 145" focusable="false"><path d="M6 56 174 8 116 137 89 82 6 56Z" fill="#fff"/><path d="m89 82 85-74-58 129-27-55Z" fill="#e9edf4"/><path d="m89 82 27 55-3-48L6 56" fill="#d7deea"/><path d="m6 56 168-48-85 74" fill="none" stroke="#aab4c4" stroke-width="2" stroke-linejoin="round"/></svg>';
  flightScene.addEventListener('animationend',animateFlightCleanup);
  document.body.appendChild(flightScene);
  form.addEventListener('submit',e=>{e.preventDefault();submit();});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
  input.addEventListener('input',()=>{input.style.height='auto';input.style.height=Math.min(input.scrollHeight,100)+'px';});
  root.querySelectorAll('.oma-prompts button').forEach(btn=>btn.addEventListener('click',()=>submit(btn.textContent)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)setOpen(false);});
})();
