"""Walk the actual file:// site with Chromium. Optional FLOWERS_SHOTS saves the field views."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
ENTRY = (Path(__file__).resolve().parents[1] / "index.html").as_uri()

def exercise(browser, width, height, motion, fallback=False):
    page=browser.new_page(viewport={"width":width,"height":height},reduced_motion=motion)
    if fallback:
        page.add_init_script("""(()=>{const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(k,...a){if(k==='webgl')return null;return get.call(this,k,...a)}})()""")
    errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.goto(ENTRY)
    film=page.locator('#cinema')
    page.wait_for_selector('#cinema[data-ready=true]:visible')
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.locator('.folio').evaluate("(e)=>e.inert")
    if fallback: assert film.get_attribute('data-renderer')=='canvas2d'
    if motion=='reduce': assert page.get_by_role('button',name='Play journey').is_visible()
    else: page.get_by_role('button',name='Pause journey').click()
    shots=os.environ.get('FLOWERS_SHOTS')
    for i,name in enumerate(['Golden hour','Sunset','Moonrise']):
        page.get_by_role('button',name=name,exact=True).click()
        assert film.locator('.film-title').inner_text()==name+'.'
        assert page.get_by_role('button',name=name,exact=True).get_attribute('aria-pressed')=='true'
        if shots:
            path=Path(shots);path.mkdir(parents=True,exist_ok=True)
            page.screenshot(path=path/f'{width}-{i+1}-{name.lower().replace(" ","-")}.jpg',type='jpeg',quality=90)
    page.get_by_role("button",name="Choose a flower note").click()
    film.locator("#flower-index").get_by_role("button",name="Velvet rose").click()
    assert "one flower" in film.locator("#film-pick").inner_text()
    page.keyboard.press('ArrowLeft')
    assert film.locator('.film-title').inner_text()=='Sunset.'
    # A real pointer in the field must open a note; sample a few interior foreground flowers.
    for fy in (.66,.74,.61,.57):
        for fx in (.47,.59,.32,.66,.23):
            page.mouse.click(width*fx,height*fy)
            if film.locator('#film-pick').is_visible():break
        if film.locator('#film-pick').is_visible():break
    assert film.locator('#film-pick').is_visible()
    page.get_by_role('button',name='Grow a bouquet').click()
    assert not film.is_visible()
    assert page.locator("body").get_attribute("data-phase")=="seed"
    page.get_by_role("button",name="Water the seed").click()
    page.wait_for_selector('body[data-phase="bouquet"]')
    page.locator('button[data-pick="lily"]').click()
    assert "distance" in page.locator("#copy").inner_text()
    page.get_by_role("button",name="Open the meadow").click()
    page.wait_for_selector('#cinema:visible')
    film.get_by_role('button',name='View ASCII field').click()
    assert page.locator('#ink').get_attribute('aria-pressed') == 'true'
    page.locator('#typefield [data-flower="rose"]').click()
    page.wait_for_selector('body[data-phase="bouquet"] #next:enabled')
    assert "Rose" in page.locator('#artname').inner_text()
    page.locator('#next').click()
    page.wait_for_selector('#cinema:visible')
    film.get_by_role('button',name='View ASCII field').click()
    page.locator('#ink').click()
    page.locator('#picks [data-flower="cosmos"]').click()
    page.wait_for_selector('body[data-phase="bouquet"] #next:enabled')
    assert 'Cosmos' in page.locator('#artname').inner_text()
    page.keyboard.press('Escape')
    assert page.locator('body').get_attribute('data-phase') == 'seed'
    page.locator('#enter-film').click()
    page.keyboard.press('Escape')
    assert not film.is_visible()
    page.locator('a[href="classic.html"]').click()
    assert page.locator('#btn-water').is_visible()
    assert not errors,errors
    page.close()

if __name__=="__main__":
    with sync_playwright() as driver:
        browser=driver.chromium.launch(executable_path=os.environ.get("CHROME_BIN"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
        exercise(browser,1440,900,"no-preference")
        exercise(browser,390,844,"reduce")
        exercise(browser,320,680,"reduce",True)
        browser.close()
    print("Three cinematic and seed-to-bouquet walkthroughs passed (including a forced 2D renderer).")
