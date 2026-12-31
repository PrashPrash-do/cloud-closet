/* Personal logins, kept on this device. Each account gets its own closet, trips and history.
   This separates people who share a phone or computer. It is not a server account. */
const Auth = (() => {
  const read = (k, d) => { try{ return JSON.parse(localStorage.getItem(k)) ?? d; }catch(e){ return d; } };
  const users = read('drape.users', []);
  const me = users.find(u => u.id === read('drape.session', null));
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  async function hash(password, salt){
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 150000 }, key, 256));
  }
  const enter = id => { localStorage.setItem('drape.session', JSON.stringify(id)); location.reload(); };

  function gate(){
    const app = document.querySelector('.app'); app.inert = true;
    const el = document.createElement('div'); el.id = 'gate';
    let creating = !users.length;
    el.innerHTML = `<div class="gate-box">
      <h1>Drape</h1>
      <p class="lead">Your own clothes, sorted into outfits.</p>
      <div class="gate-photos">${['tee','jeans','jacket','dress','shoes','shirt','cardigan','trousers'].map(n => `<img src="refs/${n}.webp" alt="Example ${n}">`).join('')}</div>
      <form id="gateForm">
        <h2></h2>
        <input name="user" placeholder="Your name" autocomplete="username" required maxlength="30" aria-label="Your name">
        <input name="pass" type="password" placeholder="Password (6 or more characters)" required minlength="6" aria-label="Password">
        <button class="btn primary" type="submit"></button>
        <p class="status err" role="alert"></p>
      </form>
      <button class="btn small" type="button" id="gateSwitch"></button>
      <p class="note">Your login and photos stay on this device. A forgotten password cannot be reset.</p>
    </div>`;
    document.body.append(el);
    const form = el.querySelector('form'), msg = el.querySelector('.status');
    const paint = () => {
      el.querySelector('h2').textContent = creating ? 'Create your closet' : 'Log in';
      form.querySelector('button').textContent = creating ? 'Create account' : 'Log in';
      el.querySelector('#gateSwitch').textContent = creating ? 'I already have an account' : 'Create a new account';
      el.querySelector('#gateSwitch').hidden = !users.length;
      form.pass.autocomplete = creating ? 'new-password' : 'current-password';
      msg.textContent = '';
    };
    el.querySelector('#gateSwitch').addEventListener('click', () => { creating = !creating; paint(); });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const name = form.user.value.trim(), found = users.find(u => u.name.toLowerCase() === name.toLowerCase());
      if(!name) return void (msg.textContent = 'Enter your name.');
      try{
        if(!creating){
          if(!found || await hash(form.pass.value, found.salt) !== found.hash) return void (msg.textContent = 'Name or password is wrong.');
          return enter(found.id);
        }
        if(found) return void (msg.textContent = 'That name is taken on this device.');
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7), salt = hex(crypto.getRandomValues(new Uint8Array(16)));
        // The first account keeps whatever was already saved on this device.
        users.push({ id, name, salt, hash: await hash(form.pass.value, salt), main: !users.length });
        localStorage.setItem('drape.users', JSON.stringify(users));
        enter(id);
      }catch(err){ msg.textContent = 'This browser blocked saving the account.'; }
    });
    paint();
  }

  if(me){
    const out = document.createElement('button');
    out.type = 'button'; out.className = 'btn small'; out.textContent = 'Log out';
    out.title = `Logged in as ${me.name}`;
    out.addEventListener('click', () => { localStorage.removeItem('drape.session'); location.reload(); });
    document.querySelector('.top-actions').append(out);
  } else gate();

  const suffix = me && !me.main ? '-' + me.id : '';
  return {
    db: 'drape' + suffix,
    key: k => k === 'drape.theme' ? k : k + suffix,
    // Never resolves while logged out, so no closet is opened behind the login screen.
    ready: me ? Promise.resolve() : new Promise(() => {})
  };
})();
