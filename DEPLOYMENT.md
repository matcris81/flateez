# Deploying Flateez to AWS

Every push to `main` builds a Docker image, pushes it to ECR and rolls it out to ECS.
The GitHub workflow signs in to AWS with GitHub's identity provider (OIDC), so no AWS keys are stored in GitHub.

## How it fits together

```
Browser --HTTPS--> CloudFront --HTTP--> Load balancer --> ECS Fargate task
                                         (accepts         ├── app    (Express API + built React client, port 3000)
                                          CloudFront       └── mongo  (listens on 127.0.0.1 only, data on encrypted EFS)
                                          traffic only)
```

Everything is defined in `infra/flateez.yml` (one CloudFormation stack, region `ap-southeast-2`):

- **ECR** repository `flateez`, scanned on push, keeps the last 15 images
- **ECS** cluster and service `flateez`: one Fargate task (0.5 vCPU, 1 GB)
- **MongoDB** runs next to the app in the same task, reachable only from inside it, with a password stored in Secrets Manager (`flateez/mongo`). Its data is on encrypted EFS with daily AWS Backup, so it survives redeploys.
- **JWT signing key** is in Secrets Manager (`flateez/jwt-secret`)
- **CloudFront** provides the HTTPS URL. The load balancer's security group only admits CloudFront's origin-facing IP ranges.
- **IAM role** `flateez-github-deploy` can only be assumed by `main` in `matcris81/flateez`, and can only push this image and update this service.

Deploys stop the old task before starting the new one, because two MongoDB processes must never share the data files. Expect about a minute of downtime per deploy.

## Everyday use

Push to `main`. Progress shows in the repo's **Actions** tab.

## Changing infrastructure

```bash
export AWS_PROFILE=flattey AWS_REGION=ap-southeast-2
aws cloudformation deploy --stack-name flateez --template-file infra/flateez.yml \
  --capabilities CAPABILITY_NAMED_IAM --parameter-overrides DesiredCount=1
```

Always pass `DesiredCount=1`. The template defaults to 0, which is only for the very first deploy before any image exists.

## Demo data

With `SeedDemoData=true` (the default), the app seeds demo users and listings the first time it starts against an empty database. All demo accounts use the password `password123`, for example `sarah.landlord@example.com` and `emma.renter@example.com`. The site is public, so anyone can log in with them. Set `SeedDemoData=false` and clear the database before using it for real people.

## Logs and debugging

```bash
aws logs tail /ecs/flateez --follow
aws ecs execute-command --cluster flateez --task <task-id> --container app --interactive --command sh
```

`execute-command` needs the Session Manager plugin installed locally.

## Known limits

- The hop from CloudFront to the load balancer is plain HTTP. Encrypting it needs a domain and an ACM certificate on the load balancer.
- One task only. Scaling out needs a separate database (for example DocumentDB) instead of the sidecar.
- CloudFormation updates reset the task definition to the image tagged `latest`, which is always the most recent build from `main`.
