import os
import json
from crewai import Agent, Task, Crew, Process
from langchain_groq import ChatGroq

def get_llm():
    # Groq LLM connection
    api_key = os.getenv("GROQ_API_KEY", "placeholder_key")
    return ChatGroq(temperature=0.7, model_name="llama-3.3-70b-versatile", groq_api_key=api_key)

def run_audit_crew(inventory_data, security_policies):
    """
    Creates and configures the CrewAI multi-agent system for auditing cloud infrastructure.
    """
    llm = get_llm()

    # 1. Cost Auditor Agent
    cost_auditor = Agent(
        role="Cost Auditor",
        goal="Analyze the cloud infrastructure inventory and identify idle or unused resources to optimize costs.",
        backstory="An experienced cloud financial analyst who specializes in identifying waste and minimizing cloud bills.",
        verbose=True,
        allow_delegation=False,
        llm=llm
    )

    # 2. Security Guard Agent
    security_guard = Agent(
        role="Security Guard",
        goal="Evaluate the cloud infrastructure against the provided security policies to identify vulnerabilities like open ports or missing encryption.",
        backstory="A seasoned cybersecurity engineer who meticulously scans systems for policy violations and potential security risks.",
        verbose=True,
        allow_delegation=False,
        llm=llm
    )

    # 3. Reporter Agent
    reporter = Agent(
        role="Reporter",
        goal="Aggregate the findings from the Cost Auditor and Security Guard into a comprehensive and structured JSON audit report.",
        backstory="A detail-oriented technical writer who excels at compiling complex technical findings into clear, actionable reports.",
        verbose=True,
        allow_delegation=False,
        llm=llm
    )

    # Tasks
    inventory_str = json.dumps(inventory_data, indent=2)
    policies_str = json.dumps(security_policies, indent=2)
    
    cost_task = Task(
        description=f"Analyze this infrastructure inventory data and list any idle or unused resources.\n\nInventory Data:\n{inventory_str}",
        expected_output="A list of idle/unused resources with suggestions for cost savings.",
        agent=cost_auditor
    )

    security_task = Task(
        description=f"Evaluate this infrastructure inventory data against these security policies. List any violations.\n\nInventory Data:\n{inventory_str}\n\nSecurity Policies:\n{policies_str}",
        expected_output="A list of security violations with the corresponding resources and policies.",
        agent=security_guard
    )

    report_task = Task(
        description="Compile the findings from the cost and security tasks into a final, structured JSON report matching the audit report template format.",
        expected_output="A strictly formatted JSON string representing the final audit report, containing a summary and a list of findings.",
        agent=reporter
    )

    # Form the Crew
    audit_crew = Crew(
        agents=[cost_auditor, security_guard, reporter],
        tasks=[cost_task, security_task, report_task],
        process=Process.sequential
    )

    # Kickoff the Crew
    result = audit_crew.kickoff()
    
    # In a real scenario, we might parse the JSON. For now, returning the raw text.
    return result

def remediate_finding(resource_id: str):
    """
    Mock auto-remediation function.
    In a real system, this would call AWS/Azure APIs to modify the resource.
    """
    return {
        "status": "success",
        "message": f"Successfully remediated resource {resource_id}.",
        "action_taken": "Applied security patch and restricted public access."
    }

if __name__ == "__main__":
    # Test execution
    dummy_inventory = {"resources": []}
    dummy_policies = {"policies": []}
    print(run_audit_crew(dummy_inventory, dummy_policies))
