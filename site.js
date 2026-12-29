const link = (url, text) => url ? `<a class="button" href="${url}">${text}</a>` : ''
const linkedIn = 'href="https://www.linkedin.com/in/michaelgiacco/"'
const p = projects.find(p => location.pathname.includes('/about-' + p.id))
const old = projects.find(p => '#' + p.id === location.hash)
if (old) location.replace('about-' + old.id)
else if (location.hash) history.replaceState(null, '', location.pathname)
document.body.innerHTML = `<header><a class="button" ${linkedIn}>LinkedIn</a></header>
<nav aria-label="Projects"><a href="./" ${p ? '' : 'aria-current="page"'}>Home</a>${projects.map(q => `<a href="about-${q.id}" ${q === p ? 'aria-current="page"' : ''}>${q.name}</a>`).join('')}</nav>
<main>${p ? `<h1>${p.name}</h1><p>${p.about}</p>${link(p.app, 'Open it')}${link(p.code, 'See the code')}
  <h2>How to use it</h2><ol>${p.how.map(s => `<li>${s}</li>`).join('')}</ol>`
  : `<h1>Projects</h1><section>${projects.map(q => `<a href="about-${q.id}"><h2>${q.name}</h2>${q.about}</a>`).join('')}</section>`}</main>
<footer><span>© ${new Date().getFullYear()} Mike Giacco. All rights reserved.</span><a ${linkedIn}>LinkedIn</a></footer>`
