import {readFile, mkdir, writeFile} from 'node:fs/promises';
const {username} = JSON.parse(await readFile(new URL('./config.json', import.meta.url)));
if (!process.env.GITHUB_TOKEN) { console.log('No GITHUB_TOKEN: keeping existing cards; no numbers invented.'); process.exit(0); }
const query = `query($login:String!){user(login:$login){followers{totalCount} contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}} repositories(first:100,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false){totalCount nodes{stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}`;
const r = await fetch('https://api.github.com/graphql', {method:'POST',headers:{Authorization:`Bearer ${process.env.GITHUB_TOKEN}`,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{login:username}})});
if (!r.ok) throw new Error(`GitHub returned ${r.status}`);
const json = await r.json(); if(json.errors) throw new Error(JSON.stringify(json.errors));
await mkdir(new URL('./data/',import.meta.url),{recursive:true});
await writeFile(new URL('./data/github.json',import.meta.url),JSON.stringify({updated:new Date().toISOString(),...json.data.user},null,2));
