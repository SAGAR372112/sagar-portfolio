export const title = "Sagar Nanera — Software & AI Developer"
export const description = "Python developer in Gujarat building Django APIs, reliable cloud services and AI tools for recruitment and publishing."
export const profile = {
  email:"sagarnanera372@gmail.com",
  github:"https://github.com/SAGAR372112",
  linkedin:"https://www.linkedin.com/in/sagar-nanera-4b205b286/",
  photo:"" // [TODO] /sagar.webp
}
export const skills = [
  ["Frontend","JavaScript · HTML · CSS · Streamlit"],
  ["Backend","Python · Django · DRF · FastAPI · Celery · Gunicorn"],
  ["AI / ML","Groq · Scikit-learn · Pdfplumber · LLM integration"],
  ["DevOps","AWS · Docker · Linux · Git · CI/CD basics"],
  ["Databases","PostgreSQL · Redis · MySQL · Query optimization"]
]
type Project = {
  title:string; type:string; year:string; role:string; stack:string[]; problem:string; result:string
  github:string; live:string; steps:[string,string,string]; shots:string[]
}
// [TODO] Supply live URLs, NewsOps source URL and three screenshots per project.
// Only trusted, local editorial content belongs in these build-time templates.
export const projects:Project[] = [
  {
    title:"AI Resume Analyzer",type:"Recruitment / AI",year:"2025",role:"Backend & ML development",
    stack:["Django REST Framework","Streamlit","Groq","PostgreSQL","Scikit-learn","Docker","Gunicorn"],
    problem:"Comparing a folder of PDF résumés against one job description means reading the same information in a dozen different formats.",
    result:"I extracted text with Pdfplumber and combined an LLM assessment with a Scikit-learn score. Recruiters get a ranked shortlist and a history of the scores. Inference runs separately, so changing a model leaves the API contract intact.",
    steps:["Extract PDF text","Compare against the role","Rank & store results"],
    github:profile.github+"/AI_Resume_Analyzer",live:"",shots:[]
  },{
    title:"India Daily Brief",type:"NewsOps / Automation",year:"Dec 2026 – Present",role:"Workflow design & operations",
    stack:["n8n","RSS APIs","Quality checks","Scheduling"],
    problem:"A daily edition needs 15 verified stories ready to go across four platforms at 7:30 AM IST. A duplicate or missed post can slip through at any step.",
    result:"I run a workflow that checks incoming stories, removes duplicates and schedules each edition across Instagram, Threads, Facebook and X. I verify the posts, correct issues and prepare a Sunday revision edition.",
    steps:["Collect 15 stories","Verify & deduplicate","Publish at 07:30 IST"],
    github:"",live:"",shots:[]
  },{
    title:"Superkart",type:"E-commerce / Full stack",year:"2025",role:"Full-stack development",
    stack:["Django","PostgreSQL","Docker Compose","PayPal","SMTP"],
    problem:"A storefront has to connect product discovery, customer accounts, payment and confirmation in a single checkout flow.",
    result:"I built the catalog, cart and authentication, connected PayPal checkout and added transactional email. A Docker Compose file brings up the same services for local development and deployment.",
    steps:["Browse the catalog","Review the cart","Pay & confirm"],
    github:profile.github+"/Django-ecommerce",live:"",shots:[]
  }
]
