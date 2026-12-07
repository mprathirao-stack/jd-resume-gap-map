// The fictional postings and résumés scripts/measure-quotes.ts runs through the live model.
// Everything here is made up: the people, the employers and the numbers. Each posting is paired
// with a résumé that fits it and one that doesn't, because a model is most tempted to invent a
// quote when the résumé has little to offer.

export const POSTINGS = {
	"claims-data-tpm": `Technical Program Manager, Claims Data
Harbor Point Insurance (a fictional insurer)

Requirements
- 5+ years managing technical programs in data engineering or analytics
- Led the delivery of data pipelines that feed reporting or machine-learning models
- Strong SQL; comfortable reviewing data quality checks
- Experience with Snowflake or Databricks
- Clear written status reporting to senior leaders

Preferred
- Insurance claims or underwriting domain knowledge
- Experience with dbt
- PMP or similar certification`,

	"cloud-finops": `Cloud FinOps Program Manager
Northgate Bank (a fictional bank)

You will
- Run the monthly cloud cost review with engineering and finance
- Build showback or chargeback reports by team and product
- Drive savings work: rightsizing, storage tiering, reserved capacity and savings plans
- Define tagging standards and track how many resources follow them

You have
- 4+ years in cloud cost management or technical program management
- Hands-on with AWS Cost Explorer or the AWS Cost and Usage Report
- SQL for cost analysis
- FinOps Certified Practitioner (nice to have)
- Experience in a regulated industry (nice to have)`,

	"security-compliance-pm": `IT Security & Compliance Program Manager
Bayview Health System (a fictional hospital network)

Must have
- Program management of security or IT compliance work across many sites
- Experience preparing for audits such as SOC 2, HIPAA or ISO 27001
- Managing a risk register and remediation plans with owners and due dates
- Rolling out device management or endpoint security tools
- Working with legal, IT and clinical leaders

Nice to have
- CISSP or CISM
- ServiceNow GRC
- Health-care experience`,

	"ml-platform-pm": `Product Manager, ML Platform
Kestrel Pharma (a fictional drug maker)

What you'll need
- 3+ years as a technical product manager for a data or ML platform
- Experience shipping a feature store, model registry or training pipeline
- Able to write clear product requirements and success metrics
- Understanding of model monitoring and data drift
- Partnering with data scientists and ML engineers

Bonus
- Python
- Experience with GxP or validated systems in life sciences
- Kubeflow or MLflow`,

	"payments-ops-analyst": `Senior Payments Operations Analyst
Clearwing Airlines (a fictional airline)

Requirements
- 4+ years in payments, treasury or finance operations
- Daily reconciliation of card processor settlements to the general ledger
- Investigating and clearing breaks; explaining variances to accounting
- Advanced Excel and SQL
- Documenting controls for audit

Nice to have
- Experience with Adyen or Stripe
- Chargeback and dispute handling
- Automation with Python`,

	"fraud-risk-pm": `Product Manager, Fraud Risk
Tidewater Payments (a fictional payments company)

Must have
- Product management for fraud, risk or trust and safety
- Shipped a fraud scoring or rules engine to production
- Defining metrics such as false-positive rate and fraud loss rate
- Working with data scientists on model features
- SQL for analysis

Nice to have
- Card-not-present fraud experience
- A/B testing of risk rules
- Familiarity with chargeback reason codes`,
} as const;

export const RESUMES = {
	ada: `Ada Byrne
Technical Program Manager

Experience
Stonebridge Analytics — Technical Program Manager, Data Engineering (2020–present)
• Led delivery of 25 data pipelines feeding the claims reporting suite and two pricing models.
• Reviewed dbt models and data quality tests with the analytics engineering team.
• Moved the warehouse from on-premise SQL Server to Snowflake over three quarters.
• Wrote a fortnightly program update for the VP of Data.

Fairlane Logistics — Project Manager, BI (2016–2020)
• Managed a team of six building operational dashboards in Tableau.
• Wrote SQL to check dashboard numbers against the source systems.

Skills
SQL, Snowflake, dbt, Airflow basics, Tableau, Jira

Certifications
PMP`,

	rex: `Rex Morgan
Cloud Cost Program Manager

Experience
Granite Systems — Cloud Cost Program Manager (2021–present)
• Ran the monthly cloud cost review with 14 engineering teams and the finance partner.
• Built a showback report in SQL on the AWS Cost and Usage Report, by team and product.
• Led a storage tiering project that moved cold data to cheaper storage classes.
• Wrote the tagging standard and raised compliance from 55% to 92% of resources.

Orchard Software — Technical Project Manager (2018–2021)
• Coordinated quarterly releases for a payments product.

Skills
AWS (Cost Explorer, CUR, S3), SQL, Python basics, Excel`,

	mira: `Mira Okafor
Security Program Manager

Experience
Pinecrest Medical Group — IT Security Program Manager (2019–present)
• Ran the security compliance program across 31 clinics and two hospitals.
• Prepared the organization for its first HIPAA security risk assessment and a SOC 2 Type II audit.
• Kept the risk register, with an owner and due date for every remediation item.
• Rolled out mobile device management to 4,000 laptops and tablets.

Northfield County — IT Analyst (2015–2019)
• Supported the ServiceNow service desk and wrote knowledge articles.

Skills
Risk management, ServiceNow, Intune, policy writing

Certifications
CISM`,

	tomas: `Tomas Reyes
Technical Product Manager

Experience
Quill Bio — Technical Product Manager, ML Platform (2021–present)
• Shipped a feature store used by 9 data science teams.
• Wrote product requirements and success metrics for the model registry.
• Added drift alerts to model monitoring after a model's accuracy fell unnoticed.

Corvid Labs — Data Engineer (2017–2021)
• Built training data pipelines in Python and Spark.

Skills
Python, Spark, MLflow, SQL`,

	nadia: `Nadia Haddad
Payments Operations Analyst

Experience
Silverline Travel — Payments Operations Analyst (2020–present)
• Reconciled daily Adyen settlements to the general ledger.
• Investigated reconciliation breaks and explained variances to the accounting team.
• Handled chargebacks and disputes for card payments.
• Documented reconciliation controls for the external auditors.

Brightmoor Retail — Finance Assistant (2017–2020)
• Prepared month-end accruals in Excel.

Skills
Excel (advanced), SQL, Python (small automations)`,

	jun: `Jun Park
Product Manager, Risk

Experience
Ferrous Pay — Product Manager, Fraud (2020–present)
• Shipped a real-time fraud scoring service for card-not-present payments.
• Defined the false-positive rate and fraud loss rate goals for the risk team.
• Worked with data scientists to choose model features from device and order data.
• Ran A/B tests on new risk rules before rollout.

Lumen Commerce — Business Analyst (2016–2020)
• Wrote SQL reports on order and refund trends.

Skills
SQL, Looker, experimentation`,
} as const;

/** Each posting with the résumé that fits it and one that doesn't. */
export const CASES: { posting: keyof typeof POSTINGS; resume: keyof typeof RESUMES; fit: "good" | "poor" }[] =
	[
		{ posting: "claims-data-tpm", resume: "ada", fit: "good" },
		{ posting: "claims-data-tpm", resume: "jun", fit: "poor" },
		{ posting: "cloud-finops", resume: "rex", fit: "good" },
		{ posting: "cloud-finops", resume: "mira", fit: "poor" },
		{ posting: "security-compliance-pm", resume: "mira", fit: "good" },
		{ posting: "security-compliance-pm", resume: "tomas", fit: "poor" },
		{ posting: "ml-platform-pm", resume: "tomas", fit: "good" },
		{ posting: "ml-platform-pm", resume: "nadia", fit: "poor" },
		{ posting: "payments-ops-analyst", resume: "nadia", fit: "good" },
		{ posting: "payments-ops-analyst", resume: "ada", fit: "poor" },
		{ posting: "fraud-risk-pm", resume: "jun", fit: "good" },
		{ posting: "fraud-risk-pm", resume: "rex", fit: "poor" },
	];
