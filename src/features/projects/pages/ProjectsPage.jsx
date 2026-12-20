import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FolderPlus, ArrowUpRight } from "lucide-react";
import { useForm } from "react-hook-form";
import PageHeader from "../../../components/ui/PageHeader.jsx";
import Button from "../../../components/ui/Button.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import FormField from "../../../components/ui/FormField.jsx";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import StatusPill from "../../../components/ui/StatusPill.jsx";
import {
  QueryError,
  QueryLoading,
} from "../../../components/ui/QueryState.jsx";
import { projectService } from "../services/projectService.js";
import { getApiError } from "../../../services/api.js";
import {
  formatDate,
  formatBackendDate,
  isManager,
} from "../../../utils/formatters.js";
import { useAuthStore } from "../../../store/authStore.js";

export default function ProjectsPage() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const roleKnown = Boolean(user?.role && user.role !== "UNKNOWN");
  const canManage = !roleKnown || isManager(user);
  const projects = useQuery({
    queryKey: ["projects"],
    queryFn: projectService.list,
  });
  const form = useForm({
    defaultValues: { name: "", description: "", startDate: "", endDate: "" },
  });
  const create = useMutation({
    mutationFn: (values) =>
      projectService.create({
        name: values.name.trim(),
        description: values.description.trim(),
        startDate: formatBackendDate(values.startDate),
        endDate: formatBackendDate(values.endDate),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      form.reset();
      setIsCreateOpen(false);
    },
    onError: (error) =>
      form.setError("root.server", {
        message: getApiError(error, "Could not create project."),
      }),
  });

  return (
    <>
      <PageHeader
        title="Projects"
        description="Organize work into projects and keep everyone aligned."
        action={
          canManage ? (
            <Button onClick={() => setIsCreateOpen(true)}>
              <FolderPlus size={17} /> New project
            </Button>
          ) : null
        }
      />
      {!roleKnown && (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
          Your login token does not include a role claim. Project actions are
          available to try, and the backend will accept or reject them according
          to your actual role.
        </p>
      )}
      {projects.isLoading && <QueryLoading label="Loading projects" />}
      {projects.isError && (
        <QueryError error={projects.error} onRetry={projects.refetch} />
      )}
      {projects.isSuccess && projects.data.length === 0 && (
        <EmptyState
          image="/assets/illustrations/empty-projects/empty-projects.svg"
          title="No projects yet"
          description="Projects you own or have been added to will appear here."
          action={canManage ? () => setIsCreateOpen(true) : undefined}
          actionLabel={canManage ? "Create your first project" : undefined}
        />
      )}
      {projects.isSuccess && projects.data.length > 0 && (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.data.map((project, index) => (
            <article
              key={project.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <img
                src={
                  index % 2
                    ? "/assets/projects/cover-violet.svg"
                    : "/assets/projects/cover-indigo.svg"
                }
                alt=""
                className="h-28 w-full object-cover"
              />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="min-w-0 truncate text-base font-semibold text-slate-900">
                    {project.name}
                  </h2>
                  <StatusPill value={project.projectStatus} />
                </div>
                <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                  {project.description || "No description provided."}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
                  <div>
                    <p className="text-slate-400">Project owner</p>
                    <p className="mt-1 truncate font-medium text-slate-700">
                      {project.ownerName || "Not available"}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Created</p>
                    <p className="mt-1 font-medium text-slate-700">
                      {formatDate(project.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-[11px] text-slate-400">
                    {formatDate(project.startDate)} –{" "}
                    {formatDate(project.endDate)}
                  </p>
                  <Link
                    to={`/projects/${project.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Open project <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
      <Modal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create a project"
        description="Add the basic details for your new workspace project."
      >
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit((values) => create.mutate(values))}
        >
          <FormField
            id="project-name"
            label="Project name"
            placeholder="Website redesign"
            {...form.register("name", { required: "Project name is required" })}
            error={form.formState.errors.name?.message}
          />
          <div className="space-y-1.5">
            <label
              htmlFor="project-description"
              className="text-sm font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="project-description"
              rows="3"
              placeholder="What is this project about?"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              {...form.register("description")}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField
              id="project-start"
              label="Start date"
              type="date"
              {...form.register("startDate")}
            />
            <FormField
              id="project-end"
              label="End date"
              type="date"
              {...form.register("endDate")}
            />
          </div>
          {form.formState.errors.root?.server && (
            <p role="alert" className="text-sm text-rose-600">
              {form.formState.errors.root.server.message}
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Creating…" : "Create project"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
