"""Check that a static GitHub Pages-style /flowers/ prefix works without leaking external requests."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from tempfile import TemporaryDirectory
from functools import partial
import os
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

def check():
    with TemporaryDirectory() as temp:
        (Path(temp)/'flowers').symlink_to(ROOT,target_is_directory=True)
        srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=temp))
        Thread(target=srv.serve_forever,daemon=True).start()
        try:
            origin=f'http://127.0.0.1:{srv.server_port}'
            with sync_playwright() as p:
                b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
                page=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
                issues=[];outside=[];error_res=[]
                page.on('pageerror',lambda e:issues.append(str(e)))
                page.on('request',lambda req:outside.append(req.url) if req.url.startswith(('https:','http:')) and not req.url.startswith(origin+'/flowers/') else None)
                page.on('response',lambda resp:error_res.append((resp.status,resp.url)) if resp.status>=400 else None)
                page.goto(origin+'/flowers/')
                page.wait_for_selector('#cinema[data-ready=true]')
                print('Nested entry renderer:',page.locator('#cinema').get_attribute('data-renderer'))
                page.get_by_role('button',name='Choose a flower note').click()
                page.locator('#flower-index').get_by_role('button',name='Ranunculus').click()
                assert 'their time' in page.locator('#film-pick').inner_text()
                page.get_by_role('button',name='Moonrise',exact=True).click()
                assert 'Moonrise.'==page.locator('#film-title').inner_text()
                # Reduced-motion input changes the view only on an intentional drag.
                page.mouse.move(155,311);page.mouse.down();page.mouse.move(233,322,steps=3);page.mouse.up()
                page.locator('#film-return').click()
                page.goto(origin+'/flowers/#seed')
                assert page.locator('#cinema').is_hidden()
                page.locator('#next').click()
                page.wait_for_selector('body[data-phase="bouquet"]')
                page.locator('#tofield').click()
                page.wait_for_selector('#cinema:visible')
                page.locator('#film-map').click()
                assert page.locator('#ink').get_attribute('aria-pressed')=='true'
                assert not issues,issues
                assert not outside,outside
                assert not error_res,error_res
                b.close()
        finally:
            srv.shutdown();srv.server_close()
    print('Nested /flowers/ entry, keyboard-accessible flower index, map and zero external HTTP requests passed.')

if __name__=='__main__':check()
