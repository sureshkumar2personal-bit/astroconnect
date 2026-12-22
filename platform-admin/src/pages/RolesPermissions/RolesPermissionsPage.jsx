import { useEffect, useMemo, useState } from 'react';
import Icon from '../../components/icons.jsx';
import { href } from '../../router/useHashRoute.js';
import { assistantProfilePath } from '../../router/navigation.js';
import {
  ADMIN_DEPARTMENTS,
  PLATFORM_TYPE,
  ROLES,
  allowedActions,
  loadAssistants,
  presetPermissions,
} from '../../data/assistantsStore.js';
import { ADMIN_ACTIONS } from '../../data/mock/assistantsMock.js';
import { Section } from '../UserProfile/components/ui.jsx';
import { AssistantStatus, RoleTag } from '../Assistants/components/AssistantBits.jsx';
import '../Users/UsersPage.css';
import '../Assistants/AssistantsPage.css';
import '../UserProfile/UserProfilePage.css';
import './RolesPermissionsPage.css';

// Platform Management → Roles & Permissions (Super Admin only)
// (Super Admin only).
// Read-out of the existing Platform Assistant permission model
// (assistant-management.md §4): the two roles and their presets, what each
// department's modules allow, and every current staff member's role. Changes
// are made per assistant in their profile's Permissions tab, which applies
// them immediately and records them in Activity. No new roles or rules here.

const ALL_DEPTS = Object.keys(ADMIN_DEPARTMENTS);

export default function RolesPermissionsPage() {
  const [load, setLoad] = useState({ status: 'loading', list: [] });
  useEffect(() => {
    let cancelled = false;
    loadAssistants(PLATFORM_TYPE).then(
      (list) => !cancelled && setLoad({ status: 'ready', list }),
      () => !cancelled && setLoad({ status: 'error', list: [] })
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const staff = useMemo(() => load.list.filter((a) => a.status !== 'Removed').sort((x, y) => x.name.localeCompare(y.name)), [load.list]);
  // Preset actions per role, by department (Finance and Commission Settings are narrower).
  const presets = useMemo(
    () =>
      ROLES.map((role) => ({
        role,
        count: staff.filter((a) => a.role === role).length,
        byDept: ALL_DEPTS.map((dept) => {
          const perms = presetPermissions(PLATFORM_TYPE, role, [dept]);
          return [dept, [...new Set(Object.values(perms).flat())]];
        }),
      })),
    [staff]
  );

  return (
    <div className="users rp">
      <header className="u-head">
        <nav aria-label="Breadcrumb" className="u-crumbs">
          <ol>
            <li>Platform Management</li>
            <li>
              <a href={href('/access/platform-assistants')}>Platform Assistants</a>
            </li>
            <li aria-current="page">Roles &amp; Permissions</li>
          </ol>
        </nav>
        <div className="u-head__row">
          <div>
            <h1 className="u-head__title">Roles &amp; Permissions</h1>
            <p className="rp-lead">Platform Assistant roles, presets and department authority. Change an assistant's access from their profile; changes apply immediately and are recorded in Activity.</p>
          </div>
          <a className="u-btn" href={href('/access/platform-assistants')}>
            <Icon name="chevronLeft" size={16} />
            Back to Platform Assistants
          </a>
        </div>
      </header>

      <div className="p-stack">
        <Section id="rp-roles" title="Roles and presets" description="Each Platform Assistant has one role. Its preset grants these actions in every assigned department; individual permissions can then be customised within the department's limits.">
          <div className="u-table-wrap">
            <table className="u-table rp-table">
              <caption className="visually-hidden">Role presets by department</caption>
              <thead>
                <tr>
                  <th scope="col">Department</th>
                  {presets.map((p) => (
                    <th key={p.role} scope="col">
                      <RoleTag role={p.role} /> <span className="p-small">{p.count} assigned</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ALL_DEPTS.map((dept, i) => (
                  <tr key={dept}>
                    <th scope="row">{dept}</th>
                    {presets.map((p) => (
                      <td key={p.role}>{p.byDept[i][1].join(', ') || '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="rp-authority" title="Department authority" description="The most a Platform Assistant can ever be granted per module. Financial approvals, transfers and withdrawals stay with the Super Admin; Commission Settings is view and export only; assistant management cannot be delegated.">
          <div className="u-table-wrap">
            <table className="u-table rp-table rp-matrix">
              <caption className="visually-hidden">Allowed actions per module</caption>
              <thead>
                <tr>
                  <th scope="col">Department / Module</th>
                  {ADMIN_ACTIONS.map((act) => (
                    <th key={act} scope="col" className="rp-c">
                      {act}
                    </th>
                  ))}
                </tr>
              </thead>
              {ALL_DEPTS.map((dept) => (
                <tbody key={dept}>
                  <tr className="rp-dept">
                    <th scope="colgroup" colSpan={ADMIN_ACTIONS.length + 1}>
                      {dept}
                    </th>
                  </tr>
                  {ADMIN_DEPARTMENTS[dept].map((m) => {
                    const allowed = allowedActions(PLATFORM_TYPE, m);
                    return (
                      <tr key={m}>
                        <th scope="row" className="rp-module">
                          {m}
                        </th>
                        {ADMIN_ACTIONS.map((act) => (
                          <td key={act} className="rp-c">
                            {allowed.includes(act) ? (
                              <Icon name="check" size={16} className="rp-yes" aria-label="Allowed" />
                            ) : (
                              <span className="rp-no" aria-label="Not allowed">
                                —
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              ))}
            </table>
          </div>
        </Section>

        <Section id="rp-staff" title="Staff roles" description="Current Platform Assistants (removed accounts excluded). Open Manage to change departments, role or permissions.">
          {load.status === 'loading' && (
            <div className="u-skeleton" role="status" aria-label="Loading staff">
              {Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="u-skeleton__row" />
              ))}
            </div>
          )}
          {load.status === 'error' && (
            <div className="u-state u-state--error" role="alert">
              <p className="u-state__title">Staff list unavailable</p>
            </div>
          )}
          {load.status === 'ready' && !staff.length && (
            <div className="u-state">
              <p className="u-state__title">No Platform Assistants yet</p>
            </div>
          )}
          {load.status === 'ready' && staff.length > 0 && (
            <div className="u-table-wrap">
              <table className="u-table rp-table">
                <caption className="visually-hidden">Platform Assistants and their roles</caption>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Role</th>
                    <th scope="col">Departments</th>
                    <th scope="col">Permission set</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="c-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {staff.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <a className="u-name" href={href(assistantProfilePath(a.id, a.type))}>
                          {a.name}
                        </a>
                        <span className="p-small rp-id">{a.id}</span>
                      </td>
                      <td>
                        <RoleTag role={a.role} />
                      </td>
                      <td>{a.departments.join(', ') || '—'}</td>
                      <td>{a.mode}</td>
                      <td>
                        <AssistantStatus status={a.status} />
                      </td>
                      <td className="c-actions">
                        <a className="u-view" href={href(`${assistantProfilePath(a.id, a.type)}?tab=permissions`)}>
                          Manage
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}
