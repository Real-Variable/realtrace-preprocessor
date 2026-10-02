import { Request } from 'express';

export class SecurityContext {
  constructor() { }

  session(req: Request): Session | undefined {
    try {
      if (!req || !(<any>req)['kauth']) {
        console.log('No session data available on request');
        return undefined;
      }

      const sessionData = (<any>req)['kauth'];
      const tokenContent = sessionData?.grant?.access_token?.content || {};

      const fullName = tokenContent.name || '';
      const email = tokenContent.email || '';
      const username = tokenContent.preferred_username || '';
      const givenName = tokenContent.given_name || '';
      const familyName = tokenContent.family_name || '';
      const operationType = tokenContent.operationType || '';
      let resolvedOrgName = tokenContent.organizationName || '';
      let orgCode = tokenContent.organizationId || '';

      const realmRoles: string[] = tokenContent?.realm_access?.roles || [];
      const clientRoles: string[] = tokenContent?.resource_access?.rw_viewer?.roles || [];
      const userType = tokenContent.userType || 'self';

      if (process.env.sharedInstance === 'true') {
        const userGroups: string[] | undefined = tokenContent.user_groups;
        const orgGroupPrefix = '/rr_org_grp_';
        const orgGroup = userGroups?.find(v => v.startsWith(orgGroupPrefix));
        if (orgGroup) {
          orgCode = orgGroup.replace(orgGroupPrefix, '');
          resolvedOrgName = orgCode;
        }
      } else {
        orgCode = orgCode || (process.env.orgCode ?? '');
      }

      const finalOrgName =
        tokenContent.organizationName ||
        resolvedOrgName ||
        orgCode ||
        'UNKNOWN_ORG';


      console.log('Session:', {
        email,
        username,
        orgCode,
        realmRoles,
        clientRoles,
        fullName,
        givenName,
        familyName,
        finalOrgName,
        userType,
        operationType,
      });

      const session = new Session(
        email,
        username,
        orgCode,
        finalOrgName,
        realmRoles,
        clientRoles,
        fullName,
        givenName,
        familyName,
        operationType
      );

      session.userType = userType === 'organization' ? 'organization' : 'self';

      console.log('Extracted organizationId from token:', orgCode);

      return session;
    } catch (err) {
      console.error('Error in SecurityContext.session():', err);
      return undefined;
    }
  }
}

export class Session {
  private userId: string;
  private userName: string;
  private organizationId: string;
  private organizationName: string;
  private roles: string[];
  private clientRoles: string[];
  private fullName: string;
  private givenName: string;
  private familyName: string;
  private operationType: string;

  public userType: 'self' | 'organization' = 'self';

  constructor(
    userId: string,
    userName: string,
    organizationId: string,
    organizationName: string,
    roles: string[],
    clientRoles: string[],
    fullName: string,
    givenName: string,
    familyName: string,
    operationType: string
  ) {
    this.userId = userId;
    this.userName = userName;
    this.organizationId = organizationId;
    this.organizationName = organizationName;
    this.roles = roles;
    this.clientRoles = clientRoles;
    this.fullName = fullName;
    this.givenName = givenName;
    this.familyName = familyName;
    this.operationType = operationType;
  }

  getUserId(): string {
    return this.userId;
  }

  getUsername(): string {
    return this.userName;
  }

  getOrganizationId(): string {
    return this.organizationId;
  }

  getOrganizationName(): string {
    return this.organizationName;
  }

  getRoles(): string[] {
    return this.roles;
  }

  getClientRoles(): string[] {
    return this.clientRoles;
  }

  getFullName(): string {
    return this.fullName;
  }

  getGivenName(): string {
    return this.givenName;
  }

  getFamilyName(): string {
    return this.familyName;
  }

  getOperationType(): string {
    return this.operationType;
  }
}


export function getSession(req: Request): Session | undefined {
  const securityContext = new SecurityContext();
  return securityContext.session(req);
}
