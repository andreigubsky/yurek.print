import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, CircleHelp, FileImage, Menu, Minus, Package, Plus, Printer, Save, Send, ShieldCheck, Trash2, Truck, UploadCloud, X } from 'lucide-react'

const ROLL_MM = 580
const RATE = 880
const MIN_ORDER = 150
const money = n => new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 }).format(Math.ceil(n)) + ' грн'
const uid = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`
const freshItem = () => ({ id: uid(), name: '', width: 5, height: 5, quantity: 10, film: 'standard', weakGlue: false, file: null })

function Header() {
  const [menu, setMenu] = useState(false)
  const links = [['Головна', '#home'], ['Калькулятор', '#calculator'], ['Послуги', '#services'], ['Як замовити', '#how'], ['Питання-відповіді', '#faq'], ['Контакти', '#contacts']]
  return <>
    <div className="topline"><div className="wrap topline-inner"><span>UV-DTF друк наліпок на тверді поверхні</span><a href="tel:+380990702547">099 070 25 47</a></div></div>
    <header className="site-header"><div className="wrap header-inner">
      <a className="logo" href="#top"><span className="logo-mark">YP</span><span><b>YUREK <i>PRINT</i></b><small>UV-DTF · DTF · БРЕНДУВАННЯ</small></span></a>
      <nav className="desktop-nav">{links.map(([t,h])=><a href={h} key={h}>{t}</a>)}</nav>
      <a className="header-phone" href="#calculator">Калькулятор <span>↗</span></a>
      <button className="menu-toggle" onClick={()=>setMenu(v=>!v)} aria-label="Відкрити меню">{menu?<X/>:<Menu/>}</button>
    </div>{menu&&<nav className="mobile-nav">{links.map(([t,h])=><a key={h} href={h} onClick={()=>setMenu(false)}>{t}</a>)}</nav>}</header>
  </>
}

function ItemCard({ item, index, update, remove, canRemove }) {
  const fileRef = useRef(null)
  return <article className="sticker-card">
    <div className="sticker-card-head"><div className="sticker-index">{index+1}</div><div className="sticker-card-title"><b>Наліпка №{index+1}</b><small>Окремий макет / розмір / тираж</small></div><button className="icon-btn delete-btn" disabled={!canRemove} onClick={remove} title="Видалити позицію"><Trash2 size={17}/></button></div>
    <div className="field-grid four">
      <label className="field-label">Ширина, см<input type="number" min="0.1" step="0.1" value={item.width} onChange={e=>update('width',e.target.value)}/></label>
      <label className="field-label">Висота, см<input type="number" min="0.1" step="0.1" value={item.height} onChange={e=>update('height',e.target.value)}/></label>
      <label className="field-label">Кількість, шт.<input type="number" min="1" step="1" value={item.quantity} onChange={e=>update('quantity',e.target.value)}/></label>
      <label className="field-label">Тип плівки<select value={item.film} onChange={e=>update('film',e.target.value)}><option value="standard">Прозора / стандартна</option><option value="gold">Золота</option><option value="silver">Срібна</option></select></label>
    </div>
    <label className="check-row weak-check"><input type="checkbox" checked={item.weakGlue} onChange={e=>update('weakGlue',e.target.checked)}/><span><b>Наліпки для картонних коробок та паперових носіїв</b><small>Плівка з ослабленим клеєм — також для дрібних ліній та тексту.</small></span></label>
    <input ref={fileRef} type="file" accept=".pdf,.png,.svg,.ai,.eps,.psd" className="hidden-file" onChange={e=>update('file',e.target.files?.[0]||null)}/>
    <div className="upload-row"><button className="upload-btn" type="button" onClick={()=>fileRef.current?.click()}><UploadCloud size={17}/>{item.file?'Замінити макет':'Завантажити макет'}</button>{item.file?<span className="file-name"><FileImage size={15}/>{item.file.name}<button onClick={()=>update('file',null)} aria-label="Прибрати файл"><X size={14}/></button></span>:<span className="file-hint">PDF, PNG, SVG, AI, EPS</span>}</div>
  </article>
}

function RollPreview({ items, length }) {
  const total = items.reduce((s,x)=>s+(Number(x.quantity)||0),0)
  const marks = Math.min(48, Math.max(4,total))
  return <div className="roll-preview">
    <div className="roll-caption"><span><Package size={15}/> Розкладка на трансферній плівці 580 мм</span><b>{length.toFixed(2)} пог. м</b></div>
    <div className="roll-sheet"><div className="roll-ruler"><span>580 мм</span><span>↑</span></div><div className="roll-art" aria-label="Схематична розкладка наліпок">{Array.from({length:marks},(_,i)=><span key={i} style={{width:`${14+(i%4)*4}%`,height:`${12+(i%3)*5}%`,left:`${(i*19)%80}%`,top:`${(i*29)%78}%`}}/>)}</div><div className="roll-ruler vertical"><span>Довжина рулону</span></div></div>
    <small className="muted">Схематичний попередній вигляд. Фінальну розкладку технолог перевіряє за файлами макетів.</small>
  </div>
}

function Calculator({ onQuote }) {
  const [items,setItems] = useState([freshItem()])
  const update = (id,key,value)=>setItems(prev=>prev.map(x=>x.id===id?{...x,[key]:value}:x))
  const estimate = useMemo(()=>{
    let totalArea=0, linear=0
    items.forEach(item=>{
      const w=Math.max(.1,Number(item.width)||0)*10, h=Math.max(.1,Number(item.height)||0)*10, q=Math.max(1,Math.floor(Number(item.quantity)||1))
      totalArea += w*h*q
      // Approximate rectangular nesting on a 580 mm roll; 3 mm gap between pieces.
      const across=Math.max(1,Math.floor((ROLL_MM+3)/(Math.min(w,h)+3)))
      const rows=Math.ceil(q/across)
      linear += rows*(Math.max(w,h)+3)/1000
    })
    const length=Math.max(0,linear)
    const price=Math.max(MIN_ORDER,length*RATE)
    return {length,price,totalArea,qty:items.reduce((s,x)=>s+Math.max(0,Math.floor(Number(x.quantity)||0)),0),items:items.map(({id,file,...x})=>({...x,fileName:file?.name||null}))}
  },[items])
  const add=()=>setItems(p=>[...p,freshItem()])
  const remove=id=>setItems(p=>p.length>1?p.filter(x=>x.id!==id):p)
  const valid=items.every(x=>Number(x.width)>0&&Number(x.height)>0&&Number(x.quantity)>0)
  return <section id="calculator" className="section section-calculator"><div className="wrap">
    <div className="section-kicker">ОНЛАЙН-КАЛЬКУЛЯТОР UV-DTF</div><h2>Розрахуйте вартість<br/><span>вашого замовлення</span></h2>
    <p className="section-lead">Друкуємо від однієї наліпки. Додайте макети, вкажіть розмір і тираж — побачите попередній розрахунок до відправлення заявки.</p>
    <div className="order-layout"><div className="calculator-main">
      <div className="step-title"><span>1</span><div><b>Наліпки та макети</b><small>Різний розмір, плівка чи макет — окрема позиція.</small></div></div>
      <div className="sticker-list">{items.map((item,i)=><ItemCard key={item.id} item={item} index={i} update={(k,v)=>update(item.id,k,v)} remove={()=>remove(item.id)} canRemove={items.length>1}/>)}</div>
      <button className="add-sticker" onClick={add}><Plus size={17}/> Додати ще одну наліпку</button>
      <RollPreview items={items} length={estimate.length}/>
      <div className="info-note"><CircleHelp size={19}/><span>Ціна рахується за довжиною заповнення рулону шириною 580 мм. Розрахунок орієнтовний: точну розкладку та кінцеву вартість підтвердить менеджер після перевірки макетів.</span></div>
    </div>
    <aside className="estimate-panel"><div className="estimate-heading"><span>ВАШЕ ЗАМОВЛЕННЯ</span><span className="live-dot">● РОЗРАХУНОК</span></div><div className="estimate-price"><small>Орієнтовна вартість</small><strong>{money(estimate.price)}</strong><span>Мінімальне замовлення — 150 грн</span></div><div className="estimate-rows"><div><span>Кількість позицій</span><b>{items.length}</b></div><div><span>Кількість наліпок</span><b>{estimate.qty} шт.</b></div><div><span>Довжина рулону (оцінка)</span><b>{estimate.length.toFixed(2)} м</b></div><div><span>Тариф від</span><b>880 грн / пог. м</b></div></div><button className="primary-btn full" disabled={!valid} onClick={()=>onQuote(estimate)}>Перейти до заявки <span>→</span></button><p className="estimate-foot">Без оплати зараз. Рахунок після підтвердження менеджером.</p><div className="estimate-safe"><ShieldCheck size={16}/> Перевірка макетів перед друком</div></aside></div>
  </div></section>
}

function OrderForm({quote,onSubmit}) {
  const [form,setForm]=useState({name:'',phone:'',email:'',messenger:'telegram',telegram:'',delivery:'branch',city:'',branch:'',street:'',house:'',flat:'',recipient:'',payment:'card',comment:'',agree:false})
  const [files,setFiles]=useState([])
  const [submitted,setSubmitted]=useState(false)
  const set=(k,v)=>setForm(p=>({...p,[k]:v}))
  const submit=e=>{e.preventDefault();onSubmit({form,files:files.map(f=>f.name),quote});setSubmitted(true)}
  if(submitted)return <div className="success-box"><div className="success-icon"><Check size={30}/></div><h3>Заявку підготовлено!</h3><p>Це демонстраційна версія: дані ще не передаються менеджеру. Для реального прийому замовлень потрібно підключити сервер або Telegram-бота.</p><button className="primary-btn" onClick={()=>{setSubmitted(false);document.getElementById('calculator')?.scrollIntoView({behavior:'smooth'})}}>Повернутися до калькулятора</button></div>
  return <form className="order-form" onSubmit={submit}>
    <div className="step-title"><span>2</span><div><b>Контакти та оплата</b><small>Це заявка, а не оплата. Рахунок надішле менеджер після перевірки макетів.</small></div></div>
    <h3>Спосіб оплати</h3><div className="choice-grid"><label className={form.payment==='card'?'choice selected':'choice'}><input type="radio" name="payment" checked={form.payment==='card'} onChange={()=>set('payment','card')}/><span>💳</span><b>Онлайн оплата картою</b><small>Visa / Mastercard / Apple Pay</small></label><label className={form.payment==='invoice'?'choice selected':'choice'}><input type="radio" name="payment" checked={form.payment==='invoice'} onChange={()=>set('payment','invoice')}/><span>🧾</span><b>Безготівковий рахунок</b><small>Для ФОП / ТОВ</small></label></div>
    <h3>Контакти для замовлення</h3><div className="field-grid two"><label className="field-label">Ім’я *<input required value={form.name} onChange={e=>set('name',e.target.value)} placeholder="Ваше ім’я"/></label><label className="field-label">Телефон *<input required type="tel" value={form.phone} onChange={e=>set('phone',e.target.value)} placeholder="+380 __ ___ __ __"/></label><label className="field-label span-two">Email<input type="email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="name@example.com"/></label></div>
    <h3>Зручний месенджер для зв’язку</h3><div className="choice-grid three">{[['viber','Viber'],['telegram','Telegram'],['whatsapp','WhatsApp']].map(([v,t])=><label key={v} className={form.messenger===v?'mini-choice selected':'mini-choice'}><input type="radio" name="messenger" checked={form.messenger===v} onChange={()=>set('messenger',v)}/>{t}</label>)}</div>{form.messenger==='telegram'&&<label className="field-label top-gap">Ваш Telegram (необов’язково)<input value={form.telegram} onChange={e=>set('telegram',e.target.value)} placeholder="@username"/></label>}
    <h3>Доставка</h3><div className="choice-grid three">{[['branch','Відділення НП'],['locker','Поштомат НП'],['courier','Кур’єром до дверей']].map(([v,t])=><label key={v} className={form.delivery===v?'mini-choice selected':'mini-choice'}><input type="radio" name="delivery" checked={form.delivery===v} onChange={()=>set('delivery',v)}/>{t}</label>)}</div>
    <div className="field-grid two top-gap"><label className="field-label">Місто *<input required value={form.city} onChange={e=>set('city',e.target.value)} placeholder="Наприклад, Київ"/></label>{form.delivery!=='courier'?<label className="field-label">№ відділення / поштомата *<input required value={form.branch} onChange={e=>set('branch',e.target.value)} placeholder="Наприклад, 25"/></label>:<><label className="field-label">Вулиця *<input required value={form.street} onChange={e=>set('street',e.target.value)}/></label><label className="field-label">Будинок *<input required value={form.house} onChange={e=>set('house',e.target.value)}/></label><label className="field-label">Квартира / офіс<input value={form.flat} onChange={e=>set('flat',e.target.value)}/></label></>}</div>
    <label className="field-label top-gap">Отримувач (якщо не співпадає з ім’ям)<input value={form.recipient} onChange={e=>set('recipient',e.target.value)} placeholder="Прізвище Ім’я По-батькові"/></label>
    <label className="field-label top-gap">Файли макетів (якщо не додали у позиціях)<input type="file" multiple accept=".pdf,.png,.svg,.ai,.eps,.psd" onChange={e=>setFiles(Array.from(e.target.files||[]))}/></label><label className="field-label top-gap">Коментар до замовлення<textarea rows="3" value={form.comment} onChange={e=>set('comment',e.target.value)} placeholder="Додаткові побажання"/></label>
    <label className="check-row agree"><input required type="checkbox" checked={form.agree} onChange={e=>set('agree',e.target.checked)}/><span>Маю права на макети та погоджуюся з умовами замовлення і політикою конфіденційності.</span></label>
    <button type="submit" className="primary-btn full submit-btn"><Send size={17}/> Відправити заявку</button><p className="form-disclaimer">Натискаючи кнопку, ви формуєте тестову заявку у браузері. Надсилання на сервер буде підключено окремо.</p>
  </form>
}

function Services(){return <section id="services" className="section services-section"><div className="wrap"><div className="section-kicker">UV-DTF · ТВЕРДІ ПОВЕРХНІ</div><h2>Наліпки для різних<br/><span>поверхонь та виробів</span></h2><div className="service-grid">{[['Чашки та склянки','Кераміка, скло, термогорнятка'],['Метал та термоси','Пляшки, фляги, металеві корпуси'],['Пластик та акрил','Кейси, вивіски, сувенірна продукція'],['Пакування','Коробки, картон та паперові носії']].map(([t,d],i)=><article className="service-card" key={t}><div className="service-number">0{i+1}</div><h3>{t}</h3><p>{d}</p></article>)}</div></div></section>}
function HowItWorks(){return <section id="how" className="section how-section"><div className="wrap"><div className="section-kicker">ПРОСТО ТА ЗРОЗУМІЛО</div><h2>Що буде після<br/><span>заявки</span></h2><div className="how-grid">{[['01','Заявка у менеджера','Отримуємо ваші контакти, макети та параметри замовлення.'],['02','Перевірка макетів','Перевіряємо файли та підтверджуємо кінцеву вартість.'],['03','Оплата замовлення','Надсилаємо рахунок зручним способом після погодження.'],['04','Друк і доставка','Виготовляємо та надсилаємо ТТН Нової пошти.']].map(([n,t,d])=><article key={n}><b>{n}</b><h3>{t}</h3><p>{d}</p></article>)}</div></div></section>}
const faqs=[['Що таке UV-DTF друк?','Це технологія перенесення зображення зі спеціальної плівки на тверді поверхні. УФ-чорнила, білила та лак створюють насичений колір і рельєфний ефект.'],['На які поверхні можна клеїти?','Скло, кераміка, метал, пластик, ПВХ, акрил, дерево, фанера, МДФ та шкіра. Для еластичного текстилю потрібен звичайний DTF.'],['Що таке плівка з ослабленим клеєм?','Це плівка з меншою силою зчеплення монтажного шару. Вона допомагає переносити дрібний текст і тонкі лінії, а також наклеювати зображення на картон і папір.'],['Чи є золота та срібна плівка?','Так. Прозорі ділянки макета відкривають металізовану поверхню, а кольоровий друк створює зображення поверх неї.'],['Які вимоги до макета?','Приймаємо PDF або PNG з прозорим фоном, бажано від 300 dpi. JPG не підходить, якщо потрібна прозорість.'],['Який мінімальний розмір та замовлення?','Мінімальний розмір наліпки — орієнтовно від 1×1 см. Мінімальна сума замовлення — 150 грн. Максимальна ширина рулону — 580 мм.'],['Скільки часу займає виготовлення?','Термін залежить від обсягу замовлення та завантаження виробництва. Точну дату відправлення менеджер підтвердить після перевірки макетів.'],['Як правильно наклеїти UV-DTF?','Знежирте та висушіть поверхню, зніміть нижню підкладку, прикладіть наліпку, розгладьте від центру до країв і повільно зніміть монтажну плівку під кутом.']]
function FAQ(){const [open,setOpen]=useState(0);return <section id="faq" className="section faq-section"><div className="wrap faq-layout"><div><div className="section-kicker">ДОПОМОГА</div><h2>Часті<br/><span>питання</span></h2><p>Відповіді про технологію, макети та замовлення.</p></div><div className="faq-list">{faqs.map(([q,a],i)=><article key={q}><button onClick={()=>setOpen(open===i?-1:i)}>{q}<span>{open===i?<Minus size={17}/>:<Plus size={17}/>}</span></button>{open===i&&<p>{a}</p>}</article>)}</div></div></section>}
function Footer(){return <footer id="contacts" className="footer"><div className="wrap footer-inner"><div><a className="logo footer-logo" href="#top"><span className="logo-mark">YP</span><span><b>YUREK <i>PRINT</i></b><small>UV-DTF · DTF · БРЕНДУВАННЯ</small></span></a><p>UV-DTF друк наліпок для брендів, бізнесу та особистих проєктів.</p></div><div><b>Зв’язок</b><a href="tel:+380990702547">099 070 25 47</a><a href="mailto:print@uv-dtf.com.ua">print@uv-dtf.com.ua</a></div><div><b>Навігація</b><a href="#calculator">Калькулятор</a><a href="#how">Як замовити</a><a href="#faq">Питання-відповіді</a></div></div><div className="wrap copyright">© 2026 UV-DTF Центр · Демонстраційний шаблон. Контакти та умови можна змінити.</div></footer>}


function HomePage(){
  const go=id=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'})
  return <div id="home" className="home-page">
    <section className="home-hero"><div className="wrap home-hero-grid">
      <div className="home-copy">
        <div className="home-eyebrow"><span/> ВЛАСНЕ ВИРОБНИЦТВО · UV-DTF ТА DTF ДРУК</div>
        <h1>Друк, що робить<br/><em>ваш бренд</em> помітним.</h1>
        <p>Наліпки для твердих поверхонь, принти на текстилі та брендування продукції. Від однієї штуки до великих тиражів.</p>
        <div className="home-actions"><button className="home-btn yellow" onClick={()=>go('calculator')}>Розрахувати замовлення <span>↗</span></button><a href="#services" className="home-secondary">Наші послуги ↓</a></div>
        <div className="home-stats"><div><b>UV-DTF</b><span>друк наліпок</span></div><i/><div><b>DTF</b><span>друк на текстилі</span></div><i/><div><b>PRINT</b><span>для вашого бренду</span></div></div>
      </div>
      <div className="home-visual"><div className="visual-top"><b>YUREK PRINT / PRODUCTION</b><span>01 — 03</span></div><div className="visual-stage">
        <div className="visual-circle circle-a"/><div className="visual-circle circle-b"/>
        <div className="visual-label label-one">MAKE<br/><strong>YOUR</strong><br/>MARK.</div><div className="visual-label label-two">UV<span>✳</span><b>DTF</b><small>TRANSFER</small></div>
        <div className="visual-shirt">YP</div><div className="visual-star">✳</div><div className="visual-side">IDEAS<br/>INTO<br/>PRINT.</div>
      </div><div className="visual-bottom"><b>PRINT YOUR IDEA</b><span>YUREK PRINT</span></div></div>
    </div></section>
    <div className="home-strip"><div>UV-DTF PRINT <b>✳</b> DTF TEXTILE <b>✳</b> BRANDING <b>✳</b> YOUR IDEA — OUR PRINT <b>✳</b> UV-DTF PRINT <b>✳</b> DTF TEXTILE</div></div>
    <section className="home-about section"><div className="wrap about-grid"><div><div className="home-kicker">01 / ПРО YUREK PRINT</div><h2>Ми створюємо<br/>речі з <em>характером.</em></h2></div><div><p>Yurek Print — студія друку та брендування. Допомагаємо бізнесу, командам і авторам втілювати ідеї на одязі, пакуванні, сувенірній продукції та різних поверхнях.</p><p>Підбираємо технологію під матеріал, тираж і бажаний результат, приділяючи увагу якості кожного виробу.</p><button className="text-arrow" onClick={()=>go('contacts')}>Обговорити проєкт ↗</button></div></div></section>
    <section className="home-services section"><div className="wrap"><div className="home-heading"><div><div className="home-kicker">02 / НАПРЯМКИ РОБОТИ</div><h2>Технології для<br/><em>ваших задач.</em></h2></div><p>Підбираємо спосіб друку відповідно до матеріалу, тиражу та бажаного результату.</p></div>
      <div className="home-service-grid">
        <article className="home-service-card service-yellow"><div className="service-meta">01 / UV-DTF</div><div className="service-art uv-art"><div className="mock-bottle">UV<span>✳</span></div><div className="mock-sticker">STICK<br/><b>WITH</b><br/>STYLE</div></div><h3>UV-DTF наліпки</h3><p>Для скла, металу, пластику, акрилу, дерева та пакування. Рельєфний ефект і нанесення без термопреса.</p><button onClick={()=>go('calculator')}>Розрахувати UV-DTF ↗</button></article>
        <article className="home-service-card service-dark"><div className="service-meta">02 / DTF</div><div className="service-art dtf-art"><div className="mock-shirt">Y<span>✳</span>P</div><div className="mock-type">PRINT<br/>YOUR<br/>RULES</div></div><h3>DTF друк на текстилі</h3><p>Принти для футболок, худі, форми, шоперів та іншого текстилю. Насичені кольори й деталізація.</p><button onClick={()=>go('calculator')}>Замовити DTF ↗</button></article>
        <article className="home-service-card service-paper"><div className="service-meta">03 / BRANDING</div><div className="service-art brand-art"><div className="brand-pack">YOUR<br/><b>BRAND</b><small>HERE</small></div></div><h3>Брендування продукції</h3><p>Логотипи, етикетки, сувенірна продукція та корпоративний мерч для вашого бізнесу.</p><button onClick={()=>go('contacts')}>Обговорити проєкт ↗</button></article>
      </div>
    </div></section>
    <section className="home-why section"><div className="wrap why-grid"><div><div className="home-kicker">03 / ЧОМУ МИ</div><h2>Ваш задум —<br/>наша <em>робота.</em></h2><p>Від першого повідомлення до готового виробу — супроводжуємо замовлення на кожному етапі.</p><button className="home-btn yellow" onClick={()=>go('calculator')}>Почати замовлення ↗</button></div><div className="benefit-list">
      {[['01','Підбір технології','Допоможемо обрати рішення під ваш матеріал і задачу.'],['02','Увага до макета','Перевіримо файли та підкажемо, як підготувати дизайн.'],['03','Різні обсяги','Працюємо з індивідуальними замовленнями та тиражами.'],['04','Доставка по Україні','Узгодимо зручний спосіб отримання готової продукції.']].map(([n,t,d])=><article key={n}><b>{n}</b><div><h3>{t}</h3><p>{d}</p></div><span>↗</span></article>)}
    </div></div></section>
    <section className="home-cta"><div className="wrap cta-inner"><div className="home-kicker">04 / Є ІДЕЯ?</div><h2>Перетворімо її<br/><em>на готовий продукт.</em></h2><p>Почніть з онлайн-калькулятора або залиште заявку — допоможемо з вибором рішення.</p><button className="home-btn yellow" onClick={()=>go('calculator')}>Розрахувати вартість ↗</button><div className="cta-mark">YUREK<br/>PRINT<br/><b>✳</b></div></div></section>
  </div>
}

export default function App(){
  const [quote,setQuote]=useState(null)
  const [saved,setSaved]=useState(()=>{try{return JSON.parse(localStorage.getItem('uvdtf-saved-quotes')||'[]')}catch{return []}})
  const [notice,setNotice]=useState('')
  const saveQuote=()=>{const q={id:uid(),date:new Date().toLocaleString('uk-UA'),title:'Розрахунок UV-DTF',quote};const next=[q,...saved].slice(0,10);setSaved(next);localStorage.setItem('uvdtf-saved-quotes',JSON.stringify(next));setNotice('Розрахунок збережено у цьому браузері.')}
  const exportQuote=data=>{const blob=new Blob([JSON.stringify({...data,createdAt:new Date().toISOString()},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='uv-dtf-order-request.json';a.click();URL.revokeObjectURL(url)}
  useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(''),3500);return()=>clearTimeout(t)},[notice])
  return <div id="top"><Header/><main><HomePage/><section className="page-intro"><div className="wrap"><div className="breadcrumbs">Головна <span>/</span> Калькулятор <span>/</span> UV-DTF наліпки</div><div className="intro-tag">UV-DTF · ТВЕРДІ ПОВЕРХНІ</div><h1>UV-DTF друк наліпок<br/>на чашки, метал, скло та акрил</h1><p>Прозорий онлайн-калькулятор. Друк від 1 штуки, без термопреса, з 3D-ефектом. Доставка Новою поштою по Україні.</p><div className="intro-points"><span><Check size={16}/> Від 1 наліпки</span><span><Check size={16}/> Прозорий розрахунок</span><span><Check size={16}/> Перевірка макета</span></div></div></section>
    <Calculator onQuote={(estimate)=>{setQuote(estimate);document.getElementById('order')?.scrollIntoView({behavior:'smooth'});setNotice('Заповніть контакти — розрахунок буде додано до заявки.')}}/>
    <section id="order" className="section order-section"><div className="wrap order-wrap"><div className="order-aside"><div className="section-kicker">ОФОРМЛЕННЯ</div><h2>Контакти та<br/><span>доставка</span></h2><p>Заповніть дані отримувача. Це заявка, а не оплата: менеджер перевірить макети та підтвердить остаточну вартість.</p><div className="after-order"><b>Що буде після заявки</b><ol><li>Заявка у менеджера</li><li>Перевірка макетів і ціни</li><li>Рахунок на оплату</li><li>Друк та відправлення</li></ol></div><div className="saved-quotes"><b><Save size={16}/> Збережені прорахунки</b><button onClick={saveQuote}>Зберегти поточний розрахунок</button>{saved.length>0&&saved.map(q=><div className="saved-row" key={q.id}><span>{q.date}</span><button onClick={()=>setNotice('Збережений розрахунок: '+q.title)}>Переглянути</button></div>)}{notice&&<small>{notice}</small>}</div></div><OrderForm quote={quote} onSubmit={exportQuote}/></div></section>
    <Services/><HowItWorks/><FAQ/></main><Footer/></div>
}
