const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { setTimeout: delay } = require('node:timers/promises');
const { chromium } = require('playwright');
const root = path.resolve(__dirname,'..');
const names = ['rational-functions-practice-2026-11-12','cumulative-final-practice-2026-11-21','final-rehearsal-2026-11-22'];
const expected = ['54 / 58 \u00b7 93.1%','113.75 / 128 \u00b7 88.9%','92.75 / 100 \u00b7 92.8%'];
async function exportPdf(page, name) {
    const destination=path.join(root,'reviews',name+'.pdf');
    const temporary=destination+'.tmp';
    try {
        await page.pdf({path:temporary,preferCSSPageSize:true,printBackground:true});
        for(let attempt=0; ; attempt++){
            try{
                await fs.rename(temporary,destination);
                break;
            } catch(error){
                if(process.platform!=='win32' || !['EPERM','EBUSY'].includes(error.code) || attempt>=5)throw error;
                console.warn('PDF replacement temporarily locked; retrying:',destination,error.code);
                await delay(250*(attempt+1));
            }
        }
    } finally {
        await fs.rm(temporary,{force:true});
    }
}
async function verifyQuestionGrouping(page, name) {
    const failures=await page.locator('.q-card,.question-card').evaluateAll(cards=>cards.flatMap(card=>{
        const heading=card.querySelector(':scope > .question-heading');
        const title=heading && heading.querySelector('h2');
        const awards=heading && heading.querySelectorAll('.question-score');
        if(!title || !awards || awards.length!==1)return ['Missing unique question identity/award'];
        const titleBox=title.getBoundingClientRect(),awardBox=awards[0].getBoundingClientRect();
        const errors=[];
        if(Math.abs(titleBox.left-awardBox.left)>1 || awardBox.top-titleBox.bottom<3 ||
            awardBox.top-titleBox.bottom>5)errors.push(title.textContent+' award is not directly below its title');
        const layout=card.querySelector('.question-layout');
        if(layout){
            const work=layout.querySelector('.question-work'),assessment=layout.querySelector('.question-assessment');
            const workLabel=work.firstElementChild,assessmentLabel=assessment.firstElementChild;
            if(workLabel.tagName!=='H3' || assessmentLabel.textContent!=='Assessment'){
                errors.push(title.textContent+' missing subordinate evidence/assessment labels');
            } else {
                const left=workLabel.getBoundingClientRect(),right=assessmentLabel.getBoundingClientRect();
                if(innerWidth>=800 && !matchMedia('print').matches && Math.abs(left.top-right.top)>1){
                    errors.push(title.textContent+' evidence and assessment labels do not align');
                }
                if((innerWidth<800 || matchMedia('print').matches) && left.top>=right.top){
                    errors.push(title.textContent+' evidence must precede assessment in the stacked layout');
                }
            }
            const worked=assessment.querySelector(':scope > .worked-solution');
            if(worked){
                const details=[...assessment.children].filter(el=>el.tagName==='DETAILS');
                if(details.length!==2 || details[0].querySelector('summary').textContent!=='Detailed scoring' ||
                    details[1]!==worked)errors.push(title.textContent+' scoring must precede worked solution');
                if(details.length===2 && !details[0].open &&
                    Math.abs(details[1].getBoundingClientRect().top-details[0].getBoundingClientRect().bottom)>1){
                    errors.push(title.textContent+' disclosure targets have a competing blank gap');
                }
            }
        }
        return errors;
    }));
    assert.deepEqual(failures,[],name+' question identity, award and subordinate groups');
}
test('reports and dashboard retain exact awards, readable mobile/print layout and source navigation', {timeout:180000}, async()=>{
    const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
    const server=http.createServer(async(req,res)=>{
        const pathname=new URL(req.url,'http://localhost').pathname;
        const file=path.resolve(root,'.'+decodeURIComponent(pathname==='/'?'/index.html':pathname));
        if(!file.startsWith(root+path.sep)) return res.writeHead(403).end();
        try{
            const content=await fs.readFile(file);
            res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
            res.end(content);
        } catch(error){
            if(error.code!=='ENOENT')console.error('Report audit file read failed:',file,error);
            res.writeHead(error.code==='ENOENT'?404:500).end();
        }
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const base='http://127.0.0.1:'+server.address().port;
    let browser;
    try{
        browser=await chromium.launch({channel:'msedge',headless:true});
        const page=await browser.newPage({viewport:{width:1280,height:1000}});
        const errors=[];
        const equationOverflow=[];
        page.on('pageerror',error=>errors.push(error.message));
        await page.route('https://api.github.com/**',route=>route.fulfill({status:404,body:'{}'}));
        for(const [index,name] of names.entries()){
            await page.goto(base+'/reviews/'+name+'.html');
            await page.evaluate(()=>document.fonts.ready);
            assert.equal(await page.locator('#score').textContent(),expected[index]);
            assert.equal(await page.locator('article').count(),[13,16,14][index]);
            assert.equal(await page.locator('iframe,embed,.katex-error').count(),0);
            assert.equal(await page.locator('img.source-image').count(),[0,16,20][index]);
            await page.locator('img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
            assert.equal(await page.locator('.question-work').count(),[13,16,14][index]);
            assert.equal(await page.locator('.evidence-unavailable').count(),[13,0,0][index]);
            if(index>0){
                const sideBySide=await page.locator('.question-layout').first().evaluate(el=>{
                    const work=el.querySelector('.question-work').getBoundingClientRect();
                    const assessment=el.querySelector('.question-assessment').getBoundingClientRect();
                    return work.right<=assessment.left && Math.abs(work.top-assessment.top)<2;
                });
                assert.ok(sideBySide,name+' original answers sit beside their grading');
            }
            const componentCount=await page.evaluate(()=>practiceGradeReport.questions.reduce((n,q)=>n+q.components.length,0));
            assert.equal(await page.locator('.rubric-table tbody tr').count(),componentCount);
            for(const width of [320,390,1280]){
                await page.setViewportSize({width,height:1000});
                assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,name+' page overflow');
                const summary=page.locator('.question-summary');
                assert.equal(await summary.evaluate(el=>{
                    const details=el.closest('details'),open=details.open;
                    details.open=true;
                    const fits=el.parentElement.scrollWidth<=el.parentElement.clientWidth;
                    details.open=open;return fits;
                }),true,name+' question scores fit without scrolling');
                if(process.env.MCM_REPORT_EVIDENCE){
                    await fs.mkdir(process.env.MCM_REPORT_EVIDENCE,{recursive:true});
                    await page.screenshot({path:path.join(process.env.MCM_REPORT_EVIDENCE,name+'-'+width+'.png'),fullPage:true});
                }
            }
            const first=page.locator('details').first();
            await first.evaluate(detail=>{detail.open=false;});
            await page.emulateMedia({media:'print'});
            await page.evaluate(()=>dispatchEvent(new Event('beforeprint')));
            assert.equal(await page.locator('details[open]').count(),[28,34,30][index]);
            assert.equal(await page.locator('.review-actions').isVisible(),false);
            assert.equal(await page.locator('article').last().evaluate(el=>
                getComputedStyle(el).borderBottomWidth),'0px',name+' no trailing rule on an empty print page');
            if(process.env.MCM_GENERATE_REPORT_PDFS==='1'){
                await exportPdf(page,name);
            }
            await page.evaluate(()=>dispatchEvent(new Event('afterprint')));
            assert.equal(await first.evaluate(detail=>detail.open),false);
            await page.emulateMedia({media:'screen'});
        }
        const reports=(await fs.readdir(path.join(root,'reviews'))).filter(name=>
            name.endsWith('.html') && name!=='prep-test-2-proposal.html');
        assert.equal(reports.length,20,'Inventory every graded-assessment screen');
        for(const name of reports){
            await page.setViewportSize({width:1280,height:1000});
            await page.goto(base+'/reviews/'+name);
            await page.evaluate(()=>document.fonts.ready);
            await page.locator('img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
            assert.equal(await page.locator('body.mcm-report').count(),1,name+' uses the report standard');
            assert.equal(await page.locator('link[href="../shared/reports.css"]').count(),1);
            assert.equal(await page.locator('script[src="../shared/report-format.js"]').count(),1);
            assert.equal(await page.locator('.review-header').count(),1,name+' has one report header');
            assert.equal(await page.locator('.katex-error').count(),0,name+' math renders correctly');
            assert.ok(await page.locator('.q-card,.question-card').count()>0,name+' contains question grading');
            const borders=await page.locator('.q-card,.question-card,.error-item').evaluateAll(cards=>
                cards.map(card=>{
                    const style=getComputedStyle(card);
                    return {left:style.borderLeftWidth,right:style.borderRightWidth,
                        radius:style.borderRadius,background:style.backgroundColor};
                }));
            assert.ok(borders.every(border=>border.left==='0px' && border.right==='0px' &&
                border.radius==='0px' && border.background==='rgba(0, 0, 0, 0)'),
                name+' is a flat grading sheet, not bordered cards');
            const answerBorders=await page.locator('.answer-box').evaluateAll(boxes=>
                boxes.map(box=>getComputedStyle(box).borderLeftWidth));
            assert.ok(answerBorders.every(width=>width==='0px'),name+' worked answers have no decorative bars');
            assert.ok(await page.locator('summary').evaluateAll(summaries=>summaries.every(el=>
                Number.parseFloat(getComputedStyle(el).minHeight)>=44)),name+' disclosures have usable touch targets');
            const typography=await page.evaluate(()=>{
                const primary=getComputedStyle(document.body).getPropertyValue('--text-primary').trim();
                const sample=document.createElement('span');
                sample.style.color=primary;document.body.append(sample);
                const expected=getComputedStyle(sample).color;sample.remove();
                const paragraphs=[...document.querySelectorAll('.q-card p,.q-card td,.question-card p,.question-card td')];
                const nonNeutral=paragraphs.filter(p=>!p.matches('.note,.meta,.muted') &&
                    getComputedStyle(p).color!==expected).map(p=>p.textContent.slice(0,80));
                const header=document.querySelector('.review-header'),title=header.querySelector('h1');
                const meta=header.querySelector('.meta,.subtitle');
                return {
                    nonNeutral,display:getComputedStyle(header).display,
                    collision:meta && title.getBoundingClientRect().bottom>meta.getBoundingClientRect().top,
                    cardCount:document.querySelectorAll('.q-card,.question-card').length
                };
            });
            assert.deepEqual(typography.nonNeutral,[],name+' must not color question prose by status');
            assert.equal(typography.display,'block',name+' title and metadata stack');
            assert.ok(!typography.collision,name+' title must not run into metadata');
            if(names.some(short=>name===short+'.html')){
                assert.ok(await page.locator('.katex').count()>10,name+' equations use practice-test math tools');
                assert.equal(await page.locator('.summary-card > p').count(),0,name+' summary stays concise');
                const awards=page.locator('.rubric-table thead th').filter({hasText:'Award'});
                for(const award of await awards.all()){
                    assert.equal(await award.evaluate(el=>getComputedStyle(el).whiteSpace),'nowrap');
                }
            }
            for(const width of [1280,750,390,320]){
                await page.setViewportSize({width,height:1000});
                await verifyQuestionGrouping(page,name);
                assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,name+' '+width+'px page overflow');
                const oversized=await page.evaluate(()=>{
                    const closed=[...document.querySelectorAll('details')].filter(detail=>!detail.open);
                    closed.forEach(detail=>{detail.open=true;});
                    const formulas=[...document.querySelectorAll('.katex-display')]
                        .filter(el=>el.getBoundingClientRect().width>0 && el.scrollWidth>el.clientWidth+1)
                        .map(el=>el.querySelector('annotation').textContent);
                    closed.forEach(detail=>{detail.open=false;});return formulas;
                });
                if(oversized.length)equationOverflow.push({name,width,formulas:oversized});
                if(width===750){
                    assert.ok(await page.locator('.question-layout').evaluateAll(layouts=>layouts.every(el=>
                        getComputedStyle(el).gridTemplateColumns.split(' ').length===1)),
                        name+' evidence stacks on medium screens');
                }
                if(process.env.MCM_REPORT_EVIDENCE && [1280,320].includes(width)){
                    await page.screenshot({path:path.join(process.env.MCM_REPORT_EVIDENCE,'standard-'+name.replace('.html','')+'-'+width+'.png'),fullPage:true});
                    await page.screenshot({path:path.join(process.env.MCM_REPORT_EVIDENCE,'header-'+name.replace('.html','')+'-'+width+'.png')});
                    await page.locator('.q-card,.question-card').first().screenshot({
                        path:path.join(process.env.MCM_REPORT_EVIDENCE,'question-'+name.replace('.html','')+'-'+width+'.png')
                    });
                    if(name==='final-rehearsal-2026-11-22.html'){
                        await page.locator('#question-2').screenshot({
                            path:path.join(process.env.MCM_REPORT_EVIDENCE,'partial-question-'+width+'.png')
                        });
                    }
                    await page.evaluate(()=>scrollTo(0,0));
                }
            }
            const firstAward=page.locator('.question-heading .question-score').first();
            const firstScoring=page.locator('.question-assessment > details').first();
            if(await firstScoring.count()){
                const position=()=>firstAward.evaluate(el=>{
                    const rect=el.getBoundingClientRect();return {left:rect.left,top:rect.top+scrollY};
                });
                const before=await position();
                const open=await firstScoring.evaluate(el=>el.open);
                await firstScoring.evaluate(el=>{el.open=true;});
                assert.deepEqual(await position(),before,name+' expanding scoring does not relocate its award');
                await firstScoring.evaluate((el,open)=>{el.open=open;},open);
            }
            await page.emulateMedia({media:'print'});
            const closedDetails=await page.locator('details:not([open])').count();
            await page.evaluate(()=>dispatchEvent(new Event('beforeprint')));
            await verifyQuestionGrouping(page,name);
            assert.equal(await page.locator('details:not([open])').count(),0,name+' prints all solutions and scoring');
            assert.ok(await page.locator('.question-layout').evaluateAll(layouts=>layouts.every(el=>
                getComputedStyle(el).gridTemplateColumns.split(' ').length===1)),name+' prints evidence in one readable column');
            assert.equal(await page.locator('.back-link').first().isVisible(),false,name+' hides screen navigation in print');
            assert.equal(await page.locator('h1').evaluate(el=>getComputedStyle(el).color),'rgb(0, 0, 0)',name+' print text is neutral');
            if(process.env.MCM_GENERATE_REPORT_PDFS==='1' && name==='assessment-2-mini-quiz-2026-11-10.html'){
                await exportPdf(page,'assessment-2-mini-quiz-2026-11-10');
            }
            await page.evaluate(()=>dispatchEvent(new Event('afterprint')));
            assert.equal(await page.locator('details:not([open])').count(),closedDetails,name+' restores disclosure state after print');
            await page.emulateMedia({media:'screen'});
        }
        for(const colorScheme of ['light','dark']){
            await page.emulateMedia({colorScheme});
            for(const width of [320,390,1280]){
                await page.setViewportSize({width,height:1000});
                await page.goto(base+'/index.html');
                await page.evaluate(()=>document.fonts.ready);
                assert.equal(await page.locator('#precalculusGrid .activity-card').count(),9);
                assert.equal(await page.locator('[data-score-point]').count(),8);
                assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
                assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(13, 17, 23)');
                const chart=page.locator('#precalculusChartContainer');
                await page.waitForFunction(()=>{
                    const chart=document.getElementById('precalculusChartContainer');
                    return chart.querySelector('svg').viewBox.baseVal.width===chart.clientWidth;
                });
                assert.equal(await chart.evaluate(el=>el.scrollWidth<=el.clientWidth),true,'Chart must fit, not scroll');
                const geometry=await chart.evaluate(el=>{
                    const box=el.getBoundingClientRect();
                    const labels=[...el.querySelectorAll('svg text')].map(text=>text.getBoundingClientRect());
                    const points=[...el.querySelectorAll('[data-score-point]')].map(point=>point.getBoundingClientRect());
                    return {
                        outside:[...labels,...points].filter(rect=>rect.left<box.left-1 || rect.right>box.right+1 ||
                            rect.top<box.top-1 || rect.bottom>box.bottom+1).length,
                        overlaps:labels.filter((label,i)=>labels.slice(i+1).some(other=>
                            label.left<other.right && label.right>other.left &&
                            label.top<other.bottom && label.bottom>other.top)).length
                    };
                });
                assert.equal(geometry.outside,0,'Every point and label must stay inside the chart');
                assert.equal(geometry.overlaps,0,'Chart labels must not overlap');
                const finalPoint=chart.locator('[data-score-point="8"]');
                await finalPoint.focus();
                assert.equal(await finalPoint.evaluate(el=>el===document.activeElement),true);
                assert.match(await finalPoint.getAttribute('aria-label'),/Rehearsal, 92.8%, Review Nov 22, practice review/);
                const scores=await chart.locator('[data-score-point]').evaluateAll(points=>
                    points.map(point=>Number(point.getAttribute('aria-label').split(', ')[1].replace('%',''))));
                assert.deepEqual(scores,[84,89.5,72.6,46.1,65.5,93.1,88.9,92.8]);
                const fontSize=await chart.locator('svg text').evaluateAll(labels=>Math.min(...labels.map(label=>
                    Number(label.getAttribute('font-size'))*label.getScreenCTM().a)));
                assert.ok(fontSize>=12,'Smallest rendered chart label: '+fontSize);
                assert.equal(await chart.locator('rect[transform]').count(),2);
                assert.equal(await page.locator('.chart-note,.chart-scores,#precalculusFirstScore').count(),0);
                assert.equal(await page.locator('.activity-card__kind,.activity-card__subject,.activity-card__note,.activity-card__result-label').count(),0);
                const rehearsalCard=page.locator('.activity-card[href="reviews/final-rehearsal-2026-11-22.html"]');
                assert.equal(await rehearsalCard.locator('h3').count(),1);
                assert.equal(await rehearsalCard.locator('.activity-card__points').textContent(),'92.75/100');
                if(width===1280)assert.ok(await rehearsalCard.evaluate(el=>el.clientWidth)>440,'Cards should use the wider layout');
                await finalPoint.evaluate(el=>el.blur());
                if(process.env.MCM_REPORT_EVIDENCE){
                    await page.screenshot({path:path.join(process.env.MCM_REPORT_EVIDENCE,'dashboard-'+colorScheme+'-'+width+'.png'),fullPage:true});
                }
            }
            for(const width of [390,1280,320,768]){
                await page.setViewportSize({width,height:1000});
                await page.waitForFunction(()=>{
                    const chart=document.getElementById('precalculusChartContainer');
                    return chart.querySelector('svg').viewBox.baseVal.width===chart.clientWidth;
                });
                assert.equal(await page.locator('#precalculusChartContainer').evaluate(el=>el.scrollWidth<=el.clientWidth),true);
                assert.equal(await page.locator('[data-score-point]').count(),8);
            }
        }
        assert.deepEqual(equationOverflow,[],'Display equations fit without hidden or scrolling terms');
        assert.deepEqual(errors,[]);
        page.removeAllListeners('pageerror');
        const formattingErrors=[];
        page.on('pageerror',error=>formattingErrors.push(error.message));
        await page.route('**/shared/katex/auto-render.min.js',route=>route.abort());
        await page.goto(base+'/reviews/assessment-2-rational-functions-grade.html');
        assert.equal(await page.locator('.report-error[role="alert"]').textContent(),'Equation formatting unavailable.');
        assert.deepEqual(formattingErrors,['Math renderer did not load.']);
    }finally{
        if(browser)await browser.close();
        await new Promise(resolve=>server.close(resolve));
    }
});
