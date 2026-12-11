import * as cdk from 'aws-cdk-lib/core';
import { Match, Template } from 'aws-cdk-lib/assertions';
import * as CdkEmulatorApp from '../lib/cdk-emulator-app-stack';

const template = Template.fromStack(
  new CdkEmulatorApp.CdkEmulatorAppStack(new cdk.App(), 'MyTestStack'),
);

test('Standard state machine: HelloPass -> HelloLambda, with CloudWatch logging', () => {
  template.hasResourceProperties('AWS::StepFunctions::StateMachine', {
    StateMachineType: 'STANDARD',
    DefinitionString: Match.serializedJson(
      Match.objectLike({
        StartAt: 'HelloPass',
        States: {
          HelloPass: Match.objectLike({ Type: 'Pass', Next: 'HelloLambda' }),
          HelloLambda: Match.objectLike({
            Type: 'Task',
            Resource: 'arn:aws:states:::lambda:invoke',
            Parameters: Match.objectLike({ FunctionName: '${HelloFunctionArn}' }),
            End: true,
          }),
        },
      }),
    ),
    DefinitionSubstitutions: { HelloFunctionArn: Match.anyValue() },
    LoggingConfiguration: Match.objectLike({ Level: 'ALL', IncludeExecutionData: true }),
  });
});

test('Python Lambda function on latest GA runtime', () => {
  template.hasResourceProperties('AWS::Lambda::Function', {
    Runtime: 'python3.14',
    Handler: 'index.handler',
  });
});

test('State machine role can invoke the Lambda function', () => {
  template.hasResourceProperties('AWS::IAM::Policy', {
    PolicyDocument: {
      Statement: Match.arrayWith([
        Match.objectLike({ Action: 'lambda:InvokeFunction', Effect: 'Allow' }),
      ]),
    },
  });
});
