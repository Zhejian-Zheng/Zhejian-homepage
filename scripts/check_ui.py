from playwright.sync_api import Page, Route, expect, sync_playwright
from pathlib import Path
import json
import os

BASE_URL = os.environ.get("SITE_TEST_URL", "http://127.0.0.1:3000").rstrip("/")
SKILL_ROOT: Path = Path(__file__).resolve().parents[1] / "skills"
SKILL_SLUGS: list[str] = sorted(path.parent.name for path in SKILL_ROOT.glob("*/SKILL.md"))
BLOG_ROOT: Path = Path(__file__).resolve().parents[1] / "content" / "blog"
BLOG_COUNT: int = len(list(BLOG_ROOT.glob("*.mdx")))
APPROVAL_NOTE: str = "/blog/openai-agents-sdk-approval-replay"
SIDECAR_NOTE: str = "/blog/sidecar-gui-agent-harness"

def reading_background(page: Page) -> str:
 background: str = page.locator('.home-page, .field-page').evaluate('(el)=>getComputedStyle(el).background')
 assert 'linear-gradient(' in background,page.url
 return background

def check_projects(page: Page) -> None:
 action=page.locator('.hero-actions a[href="#selected-builds"]')
 expect(action).to_be_in_viewport()
 expect(page.locator('.hero-actions a')).to_have_count(3)
 assert page.locator('.hero-actions a').evaluate_all("""links => {
  const tops=links.map(link=>link.getBoundingClientRect().top)
  return Math.max(...tops)-Math.min(...tops)<8
 }"""),'header actions should fit on one line'
 expect(page.locator('.home-hero + #selected-builds + .home-feature')).to_have_count(1)
 expect(page.locator('#latest-notes a.note-row').first).to_have_attribute('href',APPROVAL_NOTE)
 action.click()
 page.wait_for_url('**#selected-builds')
 project=page.locator('.sidecar-project')
 expect(project.locator('h3')).to_be_in_viewport()
 clock=project.locator('.clock-evidence')
 stages=clock.get_by_role('radio')
 expect(stages.last).to_be_checked()
 expect(clock.locator('output')).to_contain_text('8:00')
 image=clock.locator('img')
 original=image.get_attribute('src')
 stages.last.focus()
 page.keyboard.press('ArrowLeft')
 expect(stages.first).to_be_checked()
 expect(image).not_to_have_attribute('src',original)
 assert image.evaluate('(img)=>img.decode().then(()=>img.naturalWidth===320 && img.naturalHeight===640)')
 expect(clock.locator('output')).not_to_contain_text('8:00')
 page.keyboard.press('ArrowRight')
 expect(image).to_have_attribute('src',original)
 assert image.evaluate('(img)=>img.decode().then(()=>img.naturalWidth===320 && img.naturalHeight===640)')
 project.locator(f'a[href="{SIDECAR_NOTE}"]').click()
 page.wait_for_url('**'+SIDECAR_NOTE)
 expect(page.locator('.article-language')).to_be_visible()
 page.go_back()
 page.wait_for_url('**#selected-builds')
 expect(project.locator('h3')).to_be_in_viewport()
 expect(page.locator('.article-language')).to_have_count(0)

def check_replay(page: Page) -> None:
 link=page.locator(f'.home-feature a[href="{APPROVAL_NOTE}"]')
 expect(link).to_have_count(1)
 link.scroll_into_view_if_needed()
 expect(link).to_be_in_viewport()
 steps=page.locator('.replay').get_by_role('radio')
 results=page.locator('.replay-result code')
 explanations: set[str]=set()
 expect(steps).to_have_count(3)
 for i,(entries,rows) in enumerate([("0","0"),("1","1"),("2","1")]):
  if i==0:
   steps.first.check()
  else:
   page.keyboard.press('ArrowRight')
  expect(steps.nth(i)).to_be_checked()
  expect(results).to_have_text(["done",entries,rows])
  explanations.add(page.locator('.replay-explanation').inner_text())
 assert len(explanations)==3

def check_index(page: Page) -> None:
 search=page.get_by_role('searchbox')
 tags=page.locator('.index-search select')
 records=page.locator('.note-record')
 groups=page.locator('.category-block')
 counts=page.locator('.index-categories button span')
 expect(search).to_be_in_viewport()
 assert len(set(records.evaluate_all('(links)=>links.map(link=>link.pathname)')))==BLOG_COUNT
 assert [int(n) for n in counts.all_text_contents()]==[BLOG_COUNT]+[group.locator('.note-record').count() for group in groups.all()]
 expect(page.locator(f'#category-agents a[href="{SIDECAR_NOTE}"]')).to_have_count(1)
 search.fill('快照 sqlite')
 expect(records).to_have_count(1)
 expect(records).to_have_attribute('href',APPROVAL_NOTE)
 tags.select_option('HITL')
 page.locator('.index-categories button').nth(1).click()
 expect(groups).to_have_count(1)
 expect(groups).to_have_id('category-agents')
 expect(page.locator('.index-status [role="status"]')).to_contain_text('1')
 records.click()
 page.wait_for_url('**'+APPROVAL_NOTE)
 expect(page.locator('.article-language')).to_be_visible()
 page.go_back()
 expect(search).to_have_value('快照 sqlite')
 expect(tags).to_have_value('HITL')
 expect(page.locator('.index-categories button').nth(1)).to_have_attribute('aria-pressed','true')
 expect(records).to_have_count(1)
 search.fill('no-matching-post-zz99')
 expect(records).to_have_count(0)
 expect(page.locator('.index-empty')).to_be_visible()
 page.locator('.index-status button').click()
 expect(records).to_have_count(BLOG_COUNT)
 expect(search).to_have_value('')
 expect(tags).to_have_value('')
 expect(page.locator('.index-status button')).to_have_count(0)

def check_filter_navigation(page: Page) -> None:
 page.goto(BASE_URL+'/blog?lang=zh',wait_until='networkidle')
 search=page.get_by_role('searchbox')
 tags=page.locator('.index-search select')
 search.press_sequentially('SQLite')
 tags.select_option('HITL')
 expect(page.locator('.note-record')).to_have_count(1)
 page.get_by_role('button',name='切换到英文').click()
 page.wait_for_url('**lang=en**')
 expect(search).to_have_value('SQLite')
 expect(tags).to_have_value('HITL')
 page.locator('.note-record').click()
 page.wait_for_url('**'+APPROVAL_NOTE)
 page.locator('.article-tags a').first.click()
 expect(tags).to_have_value('OpenAI Agents SDK')
 expect(search).to_have_value('')
 search.fill('HITL')
 page.locator('nav.fixed').get_by_role('link',name='Blog',exact=True).click()
 page.wait_for_url('**/blog')
 expect(search).to_have_value('')
 expect(tags).to_have_value('')
 expect(page.locator('.note-record')).to_have_count(BLOG_COUNT)

def check_contact(page: Page) -> None:
 expect(page.locator('main a[href^="mailto:"]')).to_be_visible()
 if not page.locator('main form').count():
  expect(page.locator('main input,main textarea')).to_have_count(0)
  return
 # All outgoing form requests are intercepted locally. Never send a test email.
 def mock_submission(route: Route) -> None:
  assert route.request.method=='POST' and route.request.url=='https://api.web3forms.com/submit'
  route.fulfill(status=200,json={'success':False,'message':'Test failure'})
 page.route('https://**/*',mock_submission)
 try:
  submit=page.locator('main button[type="submit"]')
  expect(submit).to_be_enabled()
  page.locator('input[name="name"]').fill('Test')
  page.locator('input[name="email"]').fill('test@example.org')
  message=page.locator('textarea[name="message"]')
  message.fill('Local form test')
  submit.click()
  expect(page.locator('form [role="status"]')).to_have_text('Test failure')
  expect(message).to_have_value('Local form test')
  expect(submit).to_be_enabled()
  page.route('https://api.web3forms.com/submit',lambda route:route.fulfill(status=200,json={'success':True}))
  submit.click()
  expect(message).to_have_value('')
  expect(submit).to_be_enabled()
 finally:
  page.unroute('https://api.web3forms.com/submit')
  page.unroute('https://**/*',mock_submission)

def check_approval_note(page: Page, lang: str, html: str) -> None:
 assert ("One snapshot, three restores" in html)==(lang=="en")
 assert ("用同一份快照恢复三次" in html)==(lang=="zh")
 expect(page.locator('.article-language')).to_have_count(1)
 related=page.locator('.related-posts a')
 expect(related).to_have_count(2)
 destinations=page.locator('.related-posts a, .article-pagination a').evaluate_all('(links)=>links.map(link=>link.pathname)')
 assert APPROVAL_NOTE not in destinations and len(set(destinations))==len(destinations)
 expect(page.locator('article pre code.language-python')).to_contain_text("ScriptedModel")
 expect(page.locator('article pre code.language-text')).to_have_text(
  "reject done 0 0\napprove done 1 1\napprove done 2 1"
 )
 headings=page.locator('article h2').evaluate_all('(els)=>els.map(el=>"#"+el.id)')
 assert headings and len(set(headings))==len(headings)
 for nav in ['.article-toc','.toc-mobile']:
  assert page.locator(nav+' a').evaluate_all('(els)=>els.map(el=>el.getAttribute("href"))')==headings

def check() -> None:
 with sync_playwright() as p:
  browser=p.chromium.launch(channel='chrome',headless=True)
  context=browser.new_context(viewport={'width':1440,'height':1000},device_scale_factor=1)
  page=context.new_page()
  errors: list[str]=[]
  page.on('pageerror', lambda error: errors.append(str(error)))
  # publishedAt is a date without a time. A client west of UTC must not lose a day.
  west=browser.new_page(timezone_id='America/Los_Angeles')
  west.on('pageerror', lambda error: errors.append(str(error)))
  west.goto(BASE_URL+APPROVAL_NOTE+'?lang=en',wait_until='networkidle')
  expect(west.locator('.article-spec__row strong').first).to_have_text('Dec 18, 2026')
  west.close()
  results=[]
  for lang in ['en','zh']:
   for path in ['/','/about','/blog','/skills','/contact','/blog/sidecar-gui-agent-harness',APPROVAL_NOTE]:
    response=page.goto(BASE_URL+path+'?lang='+lang,wait_until='networkidle')
    assert response and response.status==200,(path,response.status if response else None)
    assert page.locator('main').count()==1,path
    assert page.locator('html').get_attribute('lang')==('zh-CN' if lang=='zh' else 'en')
    canonical=page.locator('link[rel="canonical"]').get_attribute('href')
    assert canonical=='https://zhejian-homepage.vercel.app'+path+'?lang='+lang,(path,lang,canonical)
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),path
    if path == '/':
     home_background=reading_background(page)
     check_projects(page)
     check_replay(page)
    else:
     assert reading_background(page)==home_background,(path,lang)
    if path == APPROVAL_NOTE:
     check_approval_note(page,lang,response.text())
    if path == '/blog':
     assert page.locator('a[href^="/blog/"]').count()==BLOG_COUNT,'blog should expose every note'
     expect(page.locator(f'#category-agents a[href="{APPROVAL_NOTE}"]')).to_have_count(1)
     check_index(page)
    if path == '/contact':
     check_contact(page)
    if path == '/skills':
     assert page.get_by_role('heading',name='Agent Skills',exact=True).is_visible()
     assert page.locator('nav.fixed a[href="/skills"][aria-current="page"]').count()==2
     assert len(SKILL_SLUGS) >= 8,'the authored skills must be present'
     assert sorted(page.locator('.skill-card__slug').all_text_contents())==SKILL_SLUGS
     assert page.locator('.skills-empty').count()==0
     assert page.locator('.skill-install button').count()==len(SKILL_SLUGS)
     section=page.get_by_role('region',name='AI Agent Engineering',exact=True)
     assert section.locator('.skill-card').count()==len(SKILL_SLUGS)
     assert 'Hello Agents' in section.locator('.skills-section-intro').inner_text()
     assert page.locator('.skills-actions a[href="#ai-agent-engineering"]').count()==1
    if '/blog/sidecar' in path:
     assert page.locator('.article-language').count()==1
     assert page.locator('.article-meta-row .lang-switch').is_visible()
     assert page.locator('.article-toc a').count()>0
     body=page.locator('.article-language').inner_text()
     assert ('执行之前重新观察' in body)==(lang=='zh')
     assert ('Observe again before acting' in body)==(lang=='en')
     html=response.text()
     assert ('Observe again before acting' in html)==(lang=='en'), 'Inactive text leaked into RSC/HTML'
    if path in ['/','/about','/blog','/skills']:
     page.screenshot(path=f'/tmp/site-{path.strip("/") or "home"}-{lang}.png',full_page=True)
    results.append([path,lang,'passed'])
  check_filter_navigation(page)
  for slug in SKILL_SLUGS:
   for lang in ['en','zh']:
    response=page.goto(BASE_URL+'/skills/'+slug+'?lang='+lang,wait_until='networkidle')
    assert response and response.status==200,(slug,lang)
    assert reading_background(page)==home_background,(slug,lang)
    assert page.locator('nav.fixed a[href="/skills"][aria-current="page"]').count()==2
    assert page.locator('.skill-source-header a[href="/skills#ai-agent-engineering"]').count()==1
    assert page.locator('.skill-source-file').first.locator('code').text_content()==(SKILL_ROOT/slug/'SKILL.md').read_text()
    expected_files=['SKILL.md']+sorted(str(path.relative_to(SKILL_ROOT/slug)) for folder in ['references','assets','agents'] for path in (SKILL_ROOT/slug/folder).glob('*') if path.suffix in ['.md','.json','.yaml'])
    assert sorted(page.locator('.skill-source-file summary').all_text_contents())==sorted(expected_files)
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),(slug,lang)
  assert page.request.get(BASE_URL+'/skills/does-not-exist').status==404
  page.goto(BASE_URL+'/skills?lang=en',wait_until='networkidle')
  context.grant_permissions(['clipboard-read','clipboard-write'],origin=BASE_URL)
  page.locator('.skill-install button').first.click()
  expect(page.locator('.skill-install__status').first).to_have_text('Copied')
  assert page.evaluate('navigator.clipboard.readText()')=='npx skills add . --skill '+SKILL_SLUGS[0]
  expect(page.get_by_role('dialog')).not_to_be_visible()
  trigger=page.locator('.skill-card__open').first
  trigger.focus()
  page.keyboard.press('Enter')
  detail=page.get_by_role('dialog')
  expect(detail).to_be_visible()
  assert detail.locator('a').get_attribute('href')=='/skills/'+SKILL_SLUGS[0]
  assert page.evaluate('document.body.style.overflow')=='hidden'
  page.keyboard.press('Shift+Tab')
  expect(detail.locator('a')).to_be_focused()
  page.keyboard.press('Tab')
  expect(detail.get_by_role('button',name='Close details')).to_be_focused()
  for _ in range(6):
   page.keyboard.press('Tab')
   assert page.evaluate('document.activeElement.closest("dialog") !== null')
  detail.locator('.skill-install button').click()
  expect(detail.locator('.skill-install__status')).to_have_text('Copied')
  page.keyboard.press('Escape')
  expect(detail).not_to_be_visible()
  expect(trigger).to_be_focused()
  assert page.evaluate('document.body.style.overflow')!='hidden'
  page.locator('.skill-card__open').nth(1).click()
  expect(detail).to_be_visible()
  detail.get_by_role('button',name='Close details').click()
  expect(detail).not_to_be_visible()
  trigger.click()
  expect(detail).to_be_visible()
  page.mouse.click(2,2)
  expect(detail).not_to_be_visible()
  page.emulate_media(reduced_motion='reduce')
  trigger.click()
  expect(detail).to_be_visible()
  assert detail.evaluate('(element)=>element.getAnimations().length')==0
  page.keyboard.press('Escape')
  expect(detail).not_to_be_visible()
  page.emulate_media(reduced_motion='no-preference')
  page.goto(BASE_URL+'/skills?lang=zh',wait_until='networkidle')
  page.evaluate("Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {writeText: async () => {throw new Error('test clipboard failure')}}})")
  page.locator('.skill-install button').first.click()
  expect(page.locator('.skill-install__status').first).to_have_text('复制失败，请选中上方命令手动复制。')
  page.goto(BASE_URL+'/?lang=en',wait_until='networkidle')
  page.keyboard.press('Tab')
  assert page.evaluate('document.activeElement.className')=='skip-link'
  page.keyboard.press('Enter')
  expect(page.locator('#main-content')).to_be_focused()
  page.locator('nav.fixed').get_by_role('link',name='About',exact=True).click()
  page.wait_for_url('**/about')
  page.wait_for_timeout(400)
  assert page.evaluate('document.activeElement.id')=='main-content','route focus'
  assert page.locator('link[rel="canonical"]').count()==1
  assert page.locator('link[rel="canonical"]').get_attribute('href')=='https://zhejian-homepage.vercel.app/about?lang=en'
  page.go_back()
  page.wait_for_url('**#main-content')
  expect(page.locator('.home-hero')).to_be_visible()
  page.go_forward()
  page.wait_for_url('**/about')
  expect(page.locator('.about-page')).to_be_visible()
  page.get_by_role('button',name='Switch language to 中文').click()
  page.wait_for_url('**lang=zh')
  assert page.request.get(BASE_URL+'/about').text().find('<html lang="zh-CN"') >= 0
  portrait=page.locator('main header img').first
  image_response=page.request.get(portrait.evaluate('(img)=>img.currentSrc'))
  assert image_response.status==200 and len(image_response.body())<=200000
  print('About image bytes:',len(image_response.body()))
  assert page.locator('html').get_attribute('lang')=='zh-CN'
  page.goto(BASE_URL+'/blog/sidecar-gui-agent-harness?lang=en',wait_until='networkidle')
  page.locator('.article-meta-row .lang-switch button').filter(has_text='中文').click()
  page.wait_for_url('**/blog/sidecar-gui-agent-harness?lang=zh')
  assert page.locator('html').get_attribute('lang')=='zh-CN'
  assert '执行之前重新观察' in page.locator('.article-language').inner_text()
  page.locator('.article-meta-row .lang-switch button').filter(has_text='EN').click()
  page.wait_for_url('**/blog/sidecar-gui-agent-harness?lang=en')
  assert 'Observe again before acting' in page.locator('.article-language').inner_text()
  page.goto(BASE_URL+'/?lang=en',wait_until='networkidle')
  page.locator('#agent-skills').get_by_role('link',name='Explore Agent Skills').click()
  page.wait_for_url('**/skills')
  page.wait_for_function('document.activeElement.id === "main-content"')
  page.get_by_role('button',name='Switch language to 中文').click()
  page.wait_for_url('**/skills?lang=zh')
  assert page.locator('html').get_attribute('lang')=='zh-CN'
  assert page.locator('.skills-guide h2').inner_text()=='从页面到你的终端'
  assert page.locator('link[rel="canonical"]').get_attribute('href')=='https://zhejian-homepage.vercel.app/skills?lang=zh'
  page.set_viewport_size({'width':320,'height':844})
  page.goto(BASE_URL+'/?lang=en',wait_until='networkidle')
  check_projects(page)
  check_replay(page)
  for width,height in [(1024,768),(768,1024),(390,844),(320,844)]:
   page.set_viewport_size({'width':width,'height':height})
   for path in ['/','/about','/blog','/skills','/skills/agent-context-engineering','/contact','/blog/sidecar-gui-agent-harness',APPROVAL_NOTE]:
    page.goto(BASE_URL+path+'?lang=zh',wait_until='networkidle')
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),(path,width)
    if path=='/':
     home_background=reading_background(page)
     check_projects(page)
     check_replay(page)
     page.locator('.feature-link').click()
     page.wait_for_url('**'+APPROVAL_NOTE)
     expect(page.locator('html')).to_have_attribute('lang','zh-CN')
     expect(page.locator('h1')).to_contain_text('OpenAI Agents SDK')
     page.goto(BASE_URL+'/?lang=zh',wait_until='networkidle')
    else:
     assert reading_background(page)==home_background,(path,width)
    if width==390 and path=='/blog':
     assert page.locator('.toc-mobile').count()==0
     check_index(page)
    if width==390 and '/blog/sidecar' in path:
     assert page.locator('.toc-mobile').is_visible()
    if width==390:page.screenshot(path=f'/tmp/site-mobile-{path.strip("/").replace("/","-") or "home"}.png',full_page=True)
  # Switch while a pointer ripple is active, before reloading with reduced motion.
  page.mouse.move(160,300)
  page.emulate_media(reduced_motion='reduce')
  assert page.locator('canvas.digital-backdrop').evaluate("""async canvas => {
   const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
   await frame()
   await frame()
   const still = canvas.toDataURL()
   await frame()
   return still === canvas.toDataURL()
  }"""),'character field should stop when reduced motion is enabled'
  page.goto(BASE_URL+'/',wait_until='networkidle')
  assert page.locator('.project-card').first.evaluate('(el)=>getComputedStyle(el).transform')=='none'
  page.get_by_role('button',name='打开导航').click()
  assert page.locator('#mobile-navigation').is_visible()
  page.keyboard.press('Escape')
  assert not page.locator('#mobile-navigation').is_visible()
  assert page.evaluate('document.activeElement.id')=='menu-toggle'
  page.get_by_role('button',name='打开导航').click()
  page.locator('#mobile-navigation').get_by_role('link',name='Agent Skills',exact=True).click()
  page.wait_for_url('**/skills')
  assert not page.locator('#mobile-navigation').is_visible()
  assert page.locator('nav.fixed a[href="/skills"][aria-current="page"]').count()==2
  assert not errors,errors
  print(json.dumps({'pages':results,'keyboard':'passed','route_focus':'passed','locale_switch':'passed','article_language_switch':'passed','mobile':'1024/768/390/320 passed','reduced_motion':'passed','errors':errors},ensure_ascii=False))
  browser.close()

if __name__=='__main__':
 check()
