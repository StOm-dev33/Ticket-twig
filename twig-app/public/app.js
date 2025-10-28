

(function(){
  function $(sel){ return document.querySelector(sel) }
  function $all(sel){ return Array.from(document.querySelectorAll(sel)) }
  function showToast(msg){
    const el = document.getElementById('twig-toast') || document.createElement('div')
    if(!el.id){ el.id = 'twig-toast'; el.className = 'toast'; document.body.appendChild(el) }
    el.textContent = msg; el.style.display = 'block'
    setTimeout(()=>el.style.display='none',2000)
  }

  const loginForm = document.getElementById('login-form')
  if(loginForm){
    loginForm.addEventListener('submit', function(e){
      e.preventDefault()
      const email = loginForm.querySelector('#email').value.trim()
      const pass = loginForm.querySelector('#password').value
      const err = document.getElementById('login-error')
      if(!email || !pass){ err.textContent = 'Email and password required'; err.style.display='block'; return }
      const token = btoa(email + ':' + Date.now())
      localStorage.setItem('ticketapp_session', token)
      if(!localStorage.getItem('ticketapp_tickets')){
        const sample = [{id:1,title:'Sample ticket',description:'This is a sample',status:'open',priority:'low',createdAt:Date.now()}]
        localStorage.setItem('ticketapp_tickets', JSON.stringify(sample))
      }
      showToast('Signed in')
      setTimeout(()=>location.href='/dashboard',600)
    })
  }

  const signupForm = document.getElementById('signup-form')
  if(signupForm){
    signupForm.addEventListener('submit', function(e){
      e.preventDefault()
      const email = signupForm.querySelector('#email').value.trim()
      const pass = signupForm.querySelector('#password').value
      const err = document.getElementById('signup-error')
      if(!email || !pass){ err.textContent = 'Email and password required'; err.style.display='block'; return }
      localStorage.setItem('ticketapp_user', JSON.stringify({email}))
      const token = btoa(email + ':' + Date.now())
      localStorage.setItem('ticketapp_session', token)
      showToast('Account created')
      setTimeout(()=>location.href='/dashboard',600)
    })
  }

  const logoutBtn = document.getElementById('logout')
  if(logoutBtn){
    logoutBtn.addEventListener('click', function(){
      localStorage.removeItem('ticketapp_session')
      location.href = '/auth/login'
    })

    try{
      const raw = localStorage.getItem('ticketapp_tickets')
      const tickets = raw?JSON.parse(raw):[]
      $('#stat-total').textContent = tickets.length
      $('#stat-open').textContent = tickets.filter(t=>t.status==='open').length
      $('#stat-resolved').textContent = tickets.filter(t=>t.status==='closed').length
    }catch(e){ showToast('Failed to load tickets. Please retry.') }
  }

  
  const ticketsGrid = document.getElementById('tickets-grid')
  const noTickets = document.getElementById('no-tickets')
  if(ticketsGrid){
    let tickets = []
    let editingId = null
    const formTitle = document.getElementById('ticket-title')
    const formDesc = document.getElementById('ticket-description')
    const formStatus = document.getElementById('ticket-status')
    const formPriority = document.getElementById('ticket-priority')
    const submitBtn = document.getElementById('ticket-submit')
    const cancelBtn = document.getElementById('ticket-cancel')
    const err = document.getElementById('ticket-error')

    function load(){
      try{ const raw = localStorage.getItem('ticketapp_tickets'); tickets = raw?JSON.parse(raw):[]; render() }catch(e){ showToast('Failed to load tickets. Please retry.'); tickets = [] }
    }
    function save(){ localStorage.setItem('ticketapp_tickets', JSON.stringify(tickets)) }
    function render(){
      ticketsGrid.innerHTML = ''
      if(tickets.length===0){ noTickets.style.display='block'; return } else noTickets.style.display='none'
      tickets.forEach(t=>{
        const article = document.createElement('article'); article.className='ticket-card';
        article.innerHTML = `<h3>${escapeHtml(t.title)}</h3><div style="margin-bottom:8px"><span class="status ${t.status}">${t.status}</span></div><p style="color:#374151">${escapeHtml(t.description||'')}</p>`
        const actions = document.createElement('div'); actions.style.marginTop='12px'; actions.style.display='flex'; actions.style.gap='8px'
        const edit = document.createElement('button'); edit.className='btn'; edit.textContent='Edit'; edit.addEventListener('click', ()=>{ startEdit(t) })
        const del = document.createElement('button'); del.className='btn ghost'; del.textContent='Delete'; del.addEventListener('click', ()=>{ if(confirm('Delete ticket?')){ tickets = tickets.filter(x=>x.id!==t.id); save(); render(); showToast('Ticket deleted') } })
        actions.appendChild(edit); actions.appendChild(del); article.appendChild(actions); ticketsGrid.appendChild(article)
      })
    }
    function startEdit(t){ editingId = t.id; formTitle.value = t.title; formDesc.value = t.description||''; formStatus.value = t.status; formPriority.value = t.priority||'low'; submitBtn.textContent='Update'; cancelBtn.style.display='inline-block' }
    function cancelEdit(){ editingId = null; formTitle.value=''; formDesc.value=''; formStatus.value='open'; formPriority.value='low'; submitBtn.textContent='Create'; cancelBtn.style.display='none' }
    function escapeHtml(str){ return (str||'').replace(/[&"'<>]/g, function (m) { return {'&':'&amp;','"':'&quot;','\'':'&#39;','<':'&lt;','>':'&gt;'}[m] }); }

    submitBtn.addEventListener('click', ()=>{
      err.style.display='none'
      if(!formTitle.value.trim()){ err.textContent='Title is required'; err.style.display='block'; return }
      if(!['open','in_progress','closed'].includes(formStatus.value)){ err.textContent='Invalid status'; err.style.display='block'; return }
      if(editingId){
        tickets = tickets.map(t=> t.id===editingId?{...t,title:formTitle.value,description:formDesc.value,status:formStatus.value,priority:formPriority.value}:t)
        save(); render(); cancelEdit(); showToast('Ticket updated')
      }else{
        const newTicket = { id: Date.now(), title: formTitle.value, description: formDesc.value, status: formStatus.value, priority: formPriority.value, createdAt: Date.now() }
        tickets.unshift(newTicket); save(); render(); formTitle.value=''; formDesc.value=''; formStatus.value='open'; formPriority.value='low'; showToast('Ticket created')
      }
    })
    cancelBtn.addEventListener('click', ()=>{ cancelEdit() })
    load()
  }

  
  (function protect(){
    const path = location.pathname.replace(/\/$/, '') || '/'
    const protectedPaths = ['/dashboard','/tickets']
    if(protectedPaths.includes(path) && !localStorage.getItem('ticketapp_session')){
      location.href = '/auth/login'
    }
  })()

})();
