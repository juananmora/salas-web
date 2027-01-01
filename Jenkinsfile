// Deploys one released version of salas-web to one environment.
//
// The job says where and which: its folder is the environment (dev, pre or pro) and its
// VERSION parameter a tag of this repository. Jobs, agents and permissions are defined in
// the factory's repository (k8s/jenkins). This file is always read from main, so a version
// released before it existed can be deployed too; what runs is the code of the tag.
pipeline {
  agent none
  options {
    disableConcurrentBuilds()
    skipDefaultCheckout()
    timestamps()
    timeout(time: 15, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '50'))
  }
  environment {
    COMPONENT = 'salas-web'
    TARGET = "${env.JOB_NAME.tokenize('/')[-2]}"
    // The same registry, as the build sees it and as the node pulls from it.
    PUSH_REGISTRY = 'registry.jenkins.svc:5000'
    PULL_REGISTRY = 'localhost:30500'
  }
  stages {
    stage('Image') {
      agent { label 'image' }
      steps {
        script {
          if (!(params.VERSION ==~ /v\d+\.\d+\.\d+/)) error "VERSION must be a release such as v1.0.0, not '${params.VERSION}'"
          currentBuild.displayName = "#${env.BUILD_NUMBER} ${params.VERSION}"
        }
        checkout scm
        dir('release') {
          checkout scmGit(
            branches: [[name: "refs/tags/${params.VERSION}"]],
            userRemoteConfigs: scm.userRemoteConfigs,
          )
        }
        script {
          // Built once: the environments after the first one get this very image.
          if (imageDigest()) {
            echo "${env.COMPONENT} ${params.VERSION} is already built"
          } else {
            sh '[ -f release/Dockerfile ] || cp Dockerfile release/Dockerfile'
            env.REVISION = sh(returnStdout: true, script: 'git -C release rev-parse HEAD').trim()
            container('buildkit') {
              sh '''buildctl-daemonless.sh build --frontend dockerfile.v0 --progress plain \
                --local context=release --local dockerfile=release \
                --opt "label:org.opencontainers.image.version=$VERSION" \
                --opt "label:org.opencontainers.image.revision=$REVISION" \
                --output "type=image,name=$PUSH_REGISTRY/$COMPONENT:$VERSION,push=true,registry.insecure=true"'''
            }
          }
          env.DIGEST = imageDigest()
          if (!env.DIGEST) error 'The registry does not have the image'
        }
      }
    }
    stage('Environment') {
      agent { label "deploy-${env.TARGET}" }
      stages {
        stage('Deploy') {
          steps {
            checkout scm
            script {
              env.PREVIOUS = sh(
                returnStdout: true,
                script: '''kubectl -n "salas-$TARGET" get deployment "$COMPONENT" --ignore-not-found \
                  -o jsonpath='{.spec.template.metadata.labels.app\\.kubernetes\\.io/version}' ''',
              ).trim()
            }
            echo "${env.COMPONENT} in ${env.TARGET}: ${env.PREVIOUS ?: 'nothing'} -> ${params.VERSION}"
            script {
              // The public address of salas-api in each environment: the factory's
              // k8s/jenkins/06-salas.yaml publishes it there.
              env.API_URL = env.API_URL ?: [dev: 'http://localhost:30121', pre: 'http://localhost:30122', pro: 'http://localhost:30123'][env.TARGET]
            }
            sh '''
              # The browser calls salas-api directly: the environment must say where it is.
              [ -n "${API_URL:-}" ] || { echo "API_URL is not set for $TARGET: the public address of salas-api"; exit 1; }
              sed -e "s|__IMAGE__|$PULL_REGISTRY/$COMPONENT@$DIGEST|" -e "s|__VERSION__|$VERSION|" \
                -e "s|__ENVIRONMENT__|$TARGET|" -e "s|__API_URL__|$API_URL|" deploy/kubernetes.yaml > manifest.yaml
              kubectl -n "salas-$TARGET" apply -f manifest.yaml
            '''
            script { env.APPLIED = 'yes' }
            sh 'kubectl -n "salas-$TARGET" rollout status "deployment/$COMPONENT" --timeout=150s'
          }
        }
        stage('Verify') {
          steps {
            // The version the environment answers with, not the one that was asked for.
            sh '''
              url="http://$COMPONENT.salas-$TARGET.svc:8080/config.js"
              for attempt in $(seq 1 15); do
                answer=$(curl -s -m 5 "$url" || true)
                if echo "$answer" | grep -qF "\\"$VERSION\\"" && echo "$answer" | grep -qF "\\"$TARGET\\""; then
                  echo "$COMPONENT $VERSION answers in $TARGET: $answer"
                  exit 0
                fi
                sleep 2
              done
              echo "$url does not answer with $VERSION in $TARGET. Last answer: $answer"
              exit 1
            '''
          }
        }
      }
      post {
        unsuccessful {
          script {
            if (env.APPLIED) {
              sh '''
                kubectl -n "salas-$TARGET" get pods -l "app=$COMPONENT"
                kubectl -n "salas-$TARGET" logs -l "app=$COMPONENT" --tail=40 --prefix || true
              '''
              // Going back to the same version would undo an older change instead.
              if (env.PREVIOUS && env.PREVIOUS != params.VERSION) {
                echo "Going back to ${env.PREVIOUS}"
                sh '''
                  kubectl -n "salas-$TARGET" rollout undo "deployment/$COMPONENT"
                  kubectl -n "salas-$TARGET" rollout status "deployment/$COMPONENT" --timeout=150s
                '''
              }
            }
          }
        }
      }
    }
  }
}

/** The digest the registry has for this version, or '' when it was never built. */
String imageDigest() {
  sh(
    returnStdout: true,
    script: '''curl -sI -H 'Accept: application/vnd.oci.image.index.v1+json, application/vnd.oci.image.manifest.v1+json' \
      "http://$PUSH_REGISTRY/v2/$COMPONENT/manifests/$VERSION" | tr -d '\\r' | awk 'tolower($1) == "docker-content-digest:" { print $2 }' ''',
  ).trim()
}
