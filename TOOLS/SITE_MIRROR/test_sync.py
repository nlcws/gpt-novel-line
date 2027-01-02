"""Offline checks for the static mirror path and public-scope gates."""
import pathlib,tempfile,unittest
from lxml import html
import sync
class TestMirror(unittest.TestCase):
    def test_allowlist(self):
        self.assertIsNone(sync.norm('https://example.com/private'))
        self.assertIsNone(sync.norm('https://ai-agent-operations.harmoniets.chatgpt.site/%2e%2e/x'))
        self.assertIsNone(sync.norm('https://ai-agent-operations.harmoniets.chatgpt.site/%5cfile'))
    def test_paths(self):
        source='https://gpt-novel-line-portal.harmoniets.chatgpt.site/works/verification-materials'
        self.assertEqual(str(sync.relpath(source)),'gpt-novel-line-portal/works/verification-materials/index.html')
        self.assertEqual(sync.local_url(source+'#index'),'/gpt-novel-line/gpt-novel-line-portal/works/verification-materials/#index')
        self.assertEqual(sync.norm(source+'?x=1#fragment'),source)
    def test_no_hydration_and_provenance(self):
        url='https://ai-agent-operations.harmoniets.chatgpt.site/education'
        pdf='https://ai-agent-operations.harmoniets.chatgpt.site/downloads/file.txt'
        news='https://example.com/n'
        doc=html.fromstring(('<html><head><title>試験</title><link rel="canonical" href="'+url+'"><script>bad()</script></head><body><a href="/downloads/file.txt">TXT</a><a href="'+news+'">External</a><button>進む</button></body></html>').encode(),parser=html.HTMLParser(encoding='utf-8'))
        with tempfile.TemporaryDirectory() as d:
            out=pathlib.Path(d);sync.make_html(doc,url,out,{url,pdf})
            result=(out/sync.relpath(url)).read_text()
            self.assertIn('noindex,follow',result);self.assertNotIn('bad()',result)
            self.assertIn('/gpt-novel-line/ai-agent-operations/downloads/file.txt',result)
            self.assertIn(url,result);self.assertIn(news,result);self.assertIn('disabled',result)
    def test_single_configured_ui(self):
        url='https://runtime-public-archive.harmoniets.chatgpt.site/'
        doc=html.fromstring('<html><head><title>test</title></head><body><main>test</main></body></html>')
        with tempfile.TemporaryDirectory() as d:
            out=pathlib.Path(d);sync.make_html(doc,url,out,{url},{sync.OPS+'/portable-ui.js':'a'*64,sync.ARCH+'/portable-archive.js':'b'*64})
            result=html.fromstring((out/sync.relpath(url)).read_bytes())
            import json
            config=json.loads(result.xpath('//script[@id="gpt-nl-portable-config"]')[0].text)
            self.assertEqual(config['site'],'archive')
            self.assertEqual(config['roots']['ops'],'/gpt-novel-line/ai-agent-operations')
            self.assertEqual(result.xpath('//script[@src]/@src'),['/gpt-novel-line/ai-agent-operations/portable-ui.js?v='+'a'*64,'/gpt-novel-line/runtime-public-archive/portable-archive.js?v='+'b'*64])
            self.assertNotIn('mirror.js',' '.join(result.xpath('//script[@src]/@src')))
            self.assertEqual(result.xpath('//nav[@class="public-index"]/a/@href'),[sync.ROOT,sync.ROOT+'mirror-index.html'])
            self.assertNotIn('予備公開ミラー',html.tostring(result,encoding='unicode'))
    def test_write_bytes(self):
        url='https://runtime-public-archive.harmoniets.chatgpt.site/runtime-archive/content/a.txt'
        with tempfile.TemporaryDirectory() as d:
            out=pathlib.Path(d);b=b'\xef\xbb\xbfabc\r\n';sync.write(out,url,b)
            self.assertEqual((out/sync.relpath(url)).read_bytes(),b)
    def test_path_space(self):
        url='https://ai-agent-operations.harmoniets.chatgpt.site/a%20b.txt'
        self.assertEqual(str(sync.relpath(url)),'ai-agent-operations/a b.txt')
        self.assertEqual(sync.local_url(url),'/gpt-novel-line/ai-agent-operations/a%20b.txt')
    def test_git_only_active_routes(self):
        from git_only_publication import current_url, map_origins, compact_sha
        from index_gate import BASE
        from gateway import render
        old=sync.OPS+'/education'
        with tempfile.TemporaryDirectory() as d:
            out=pathlib.Path(d)
            target=out/sync.relpath(old);target.parent.mkdir(parents=True)
            target.write_text('source')
            self.assertEqual(current_url(out,old+'#lab'),BASE+'ai-agent-operations/education/#lab')
            self.assertIsNone(current_url(out,sync.OPS+'/no-such-page'))
            self.assertEqual(map_origins(old),BASE+'ai-agent-operations/education')
            self.assertEqual(target.read_text(),'source')
        self.assertEqual(len(compact_sha({'title':'井戸'})),64)
    def test_gateway(self):
        from gateway import render
        doc=html.fromstring(render(sync.HOSTS),parser=html.HTMLParser(encoding='utf-8'))
        links=doc.xpath('//a[@class="card"]')
        self.assertFalse(doc.xpath('//*[@data-primary]'))
        self.assertEqual(len(links),6)
        self.assertEqual(len(set(a.get('href') for a in links)),6)
        for a in links:
            self.assertTrue(a.get('href').startswith(sync.ROOT))
        self.assertIn(sync.ROOT+'ai-agent-operations/education/',[a.get('href') for a in links])
        self.assertNotIn('ミラー',html.tostring(doc,encoding='unicode'))
        self.assertEqual(doc.xpath('//link[@rel="icon"]/@href'),[sync.ROOT+'gateway-icon.svg'])
        self.assertEqual(doc.xpath('//header//img/@src'),[sync.ROOT+'gateway-icon.svg'])
        share=doc.xpath('//*[@id="gateway-share"]')[0]
        self.assertEqual(share.get('data-url'),sync.HOSTS['mirror_base'])
        from urllib.parse import urlsplit,parse_qs
        intent=urlsplit(share.xpath('.//a/@href')[0])
        self.assertEqual(intent.netloc,'x.com')
        self.assertEqual(parse_qs(intent.query)['url'],[sync.HOSTS['mirror_base']])
        self.assertEqual(share.xpath('.//button/@data-share'),['native','intro','link'])
        with tempfile.TemporaryDirectory() as d:
            out=pathlib.Path(d)
            sync.index_pages(out,set(),{},dict.fromkeys(sync.SLUGS,'test'))
            self.assertEqual((out/'gateway-icon.svg').read_bytes(),pathlib.Path(sync.__file__).with_name('gateway-icon.svg').read_bytes())
if __name__=='__main__':unittest.main()
