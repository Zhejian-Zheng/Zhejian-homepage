from playwright.sync_api import Page, expect, sync_playwright
from pathlib import Path
import json
import os

BASE_URL = os.environ.get("SITE_TEST_URL", "http://127.0.0.1:3000").rstrip("/")
SKILL_ROOT: Path = Path(__file__).resolve().parents[1] / "skills"
SKILL_SLUGS: list[str] = sorted(path.parent.name for path in SKILL_ROOT.glob("*/SKILL.md"))
BLOG_ROOT: Path = Path(__file__).resolve().parents[1] / "content" / "blog"
BLOG_COUNT: int = len(list(BLOG_ROOT.glob("*.mdx")))
APPROVAL_NOTE: str = "/blog/openai-agents-sdk-approval-replay"

def check_replay(page: Page) -> None:
 link=page.locator(f'main a[href="{APPROVAL_NOTE}"]')
 expect(link).to_have_count(1)
 expect(link).to_be_in_viewport()
 steps=page.locator('.replay').get_by_role('radio')
 results=page.locator('.replay-result code')
 expect(steps).to_have_count(3)
 for i,(entries,rows) in enumerate([("0","0"),("1","1"),("2","1")]):
  if i==0:
   steps.first.check()
  else:
   page.keyboard.press('ArrowRight')
  expect(steps.nth(i)).to_be_checked()
  expect(results).to_have_text(["done",entries,rows])

def check_approval_note(page: Page, lang: str, html: str) -> None:
 assert ("One snapshot, three restores" in html)==(lang=="en")
 assert ("用同一份快照恢复三次" in html)==(lang=="zh")
 expect(page.locator('.article-language')).to_have_count(1)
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
     check_replay(page)
    if path == APPROVAL_NOTE:
     check_approval_note(page,lang,response.text())
    if path == '/blog':
     assert page.locator('a[href^="/blog/"]').count()==BLOG_COUNT,'blog should expose every note'
     expect(page.locator(f'#category-agents a[href="{APPROVAL_NOTE}"]')).to_have_count(1)
     assert page.locator('.index-console').is_visible()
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
  for slug in SKILL_SLUGS:
   for lang in ['en','zh']:
    response=page.goto(BASE_URL+'/skills/'+slug+'?lang='+lang,wait_until='networkidle')
    assert response and response.status==200,(slug,lang)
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
  assert page.evaluate('document.activeElement.id')=='main-content'
  page.locator('nav.fixed').get_by_role('link',name='About',exact=True).click()
  page.wait_for_url('**/about')
  page.wait_for_timeout(400)
  assert page.evaluate('document.activeElement.id')=='main-content','route focus'
  assert page.locator('link[rel="canonical"]').count()==1
  assert page.locator('link[rel="canonical"]').get_attribute('href')=='https://zhejian-homepage.vercel.app/about?lang=en'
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
  for width,height in [(1024,768),(768,1024),(390,844),(320,844)]:
   page.set_viewport_size({'width':width,'height':height})
   for path in ['/','/about','/blog','/skills','/skills/agent-context-engineering','/contact','/blog/sidecar-gui-agent-harness',APPROVAL_NOTE]:
    page.goto(BASE_URL+path+'?lang=zh',wait_until='networkidle')
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),(path,width)
    if path=='/':
     check_replay(page)
     page.locator('.feature-link').click()
     page.wait_for_url('**'+APPROVAL_NOTE)
     expect(page.locator('html')).to_have_attribute('lang','zh-CN')
     expect(page.locator('h1')).to_contain_text('OpenAI Agents SDK')
     page.goto(BASE_URL+'/?lang=zh',wait_until='networkidle')
    if width==390 and path=='/blog':
     assert page.locator('.toc-mobile').count()==0
    if width==390 and '/blog/sidecar' in path:
     assert page.locator('.toc-mobile').is_visible()
    if width==390:page.screenshot(path=f'/tmp/site-mobile-{path.strip("/").replace("/","-") or "home"}.png',full_page=True)
  page.emulate_media(reduced_motion='reduce')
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
check()
