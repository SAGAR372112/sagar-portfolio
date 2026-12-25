import assert from 'node:assert/strict'
import {portfolio} from '../components/Portfolio.ts'
import {projects,skills,profile} from '../lib/data.ts'
import {clamp} from '../lib/effects.ts'
import {existsSync,readFileSync} from 'node:fs'
const html=portfolio()
const ids=Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1])
assert.equal(ids.length,new Set(ids).size)
for(const [,id] of html.matchAll(/(?:href="#|aria-controls="|aria-labelledby=")([^"]+)"/g))assert.ok(ids.includes(id),id)
for(const [,src] of html.matchAll(/src="\/([^"]+)"/g))assert.ok(existsSync('public/'+src),src)
for(const name of ['home','about','pipeline','skills','work','lab','experience','certifications','contact'])assert.ok(ids.includes(name),name)
assert.doesNotMatch(html,/class="comparison"|id="compare"|Raw input|Ranked matches/)
assert.equal((html.match(/data-phase=/g)||[]).length,3)
assert.equal((html.match(/class="art-slot"/g)||[]).length,2)
assert.equal((html.match(/class="art-motion"/g)||[]).length,3)
assert.ok(html.includes(profile.email)&&html.includes(profile.github)&&html.includes(profile.linkedin))
assert.equal((html.match(/<dialog /g)||[]).length,projects.length)
assert.equal((html.match(/class="accordion"/g)||[]).length,projects.length)
assert.equal((html.match(/data-layer=/g)||[]).length,skills.length)
assert.equal((html.match(/<h1/g)||[]).length,1)
assert.equal((html.match(/<footer/g)||[]).length,1)
assert.deepEqual([-1,.5,1.5].map(clamp),[0,.5,1])
const css=readFileSync('app/globals.css','utf8')
assert.equal(css.split('{').length,css.split('}').length)
assert.match(css,/prefers-reduced-motion:reduce/)
console.log('Passed structure, project, navigation, local asset and reduced motion checks.')
