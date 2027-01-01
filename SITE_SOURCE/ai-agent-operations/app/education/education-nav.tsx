import SharedMobileMenu from "../shared-mobile-menu";
export default function EducationNav({library=false}:{library?:boolean}){
 return <nav className="edu-local-nav shared-local-header" aria-label="教育特設内ナビゲーション">
  <a className="edu-brand" href="/education"><span className="edu-brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M3 9Q3 4 8 4H24Q29 4 29 9V19Q29 24 24 24H17L10 29V24H8Q3 24 3 19Z" fill="currentColor"/><path d="M12 11Q12 8 16 8Q20 8 20 12Q20 14 17 15L16 18M16 21h.1" stroke="white" strokeWidth="2.2" strokeLinecap="round"/></svg></span><span>AIと仕事をつくる<small>いっしょに学ぶ場所</small></span></a>
  <div className="edu-local-links"><a href="/education#try">はじめる</a><a href="/education#more">もっと知る</a><a href="/education/library" aria-current={library?"page":undefined}>教材を探す</a></div>
 <SharedMobileMenu links={[["はじめる","/education#try"],["もっと知る","/education#more"],["教材を探す","/education/library"]]}/></nav>
}
