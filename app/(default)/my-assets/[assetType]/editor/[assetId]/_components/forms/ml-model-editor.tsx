"use client"

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { MLModel, mlModelSchema, TaxonomyType } from "@/lib/server/types";
import FormSection from "../form-section";
import { SubmitSection } from "./submit-section";
import { FormErrorDisplay } from "./form-error-display";
import { Textarea } from "@/components/ui/textarea";
import TaxonomySelector from "@/components/taxonomy-selector";
import { convertTaxonomyToEntries } from "@/lib/taxonomy-utils";
import LoadingTaxonomiesIndicator from "./loading-taxonomies-indicator";
import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";
import LogoutClient from "@/components/logout-client";
import { ProjectSelector } from "../project-selector";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


interface MLModelEditorProps {
    isPending: boolean;
    buttonText: string;
    onChange: (asset: MLModel) => void;
    asset?: MLModel;
}

export const MLModelEditor: React.FC<MLModelEditorProps> = (props) => {
    const trpc = useTRPC();
    const { data: taxonomyLicenses, isLoading: isLoadingLicenses, error: errorLicenses } = useQuery(
        trpc.taxonomies.get.queryOptions({ taxonomyType: TaxonomyType.LICENSES }),
    );
    const { data: modelTypes, isLoading: isLoadingModelTypes, error: errorModelTypes } = useQuery(
        trpc.taxonomies.getEnum.queryOptions({ enumType: "ml_model_types" }),
    );

    const form = useForm<MLModel>({
        resolver: zodResolver(mlModelSchema),
        defaultValues: props.asset ? props.asset : {
            name: '',
            description: {
                plain: '',
            },
            relevant_link: [],
            license: '',
            version: '',
            pid: '',
            type: '',
            is_part_of: [],
        },
    });

    if (isLoadingLicenses || isLoadingModelTypes) return <LoadingTaxonomiesIndicator />;
    const hasUnauthorizedError = errorLicenses?.data?.code === 'UNAUTHORIZED' || errorModelTypes?.data?.code === 'UNAUTHORIZED';
    if (hasUnauthorizedError) {
        return <LogoutClient />
    }
    if (errorLicenses) return <div>Error: {errorLicenses.message}</div>;
    if (errorModelTypes) return <div>Error: {errorModelTypes.message}</div>;

    function onSubmit(values: MLModel) {
        props.onChange(values);
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pb-[74px]">
                <FormSection title="Basic Information">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="Enter model name" {...field} />
                                </FormControl>
                                <FormDescription>
                                    The name of the machine learning model
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="description.plain"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl>
                                    <Textarea
                                        placeholder="Enter model description"
                                        {...field}
                                    />
                                </FormControl>
                                <FormDescription>
                                    A short description of the model.
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="relevant_link"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Link</FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="Enter a related URL (e.g., https://example.com)"
                                        value={field.value?.[0] || ''}
                                        onChange={(e) => {
                                            field.onChange(e.target.value ? [e.target.value] : []);
                                        }}
                                    />
                                </FormControl>
                                <FormDescription>
                                    A single relevant link for this model.
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </FormSection>

                <FormSection title="Additional Information">
                    <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Model type</FormLabel>
                                <FormControl>
                                    <Select
                                        value={field.value || ''}
                                        onValueChange={field.onChange}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a model type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {(modelTypes || []).map((modelType) => (
                                                <SelectItem key={modelType} value={modelType}>
                                                    {modelType}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormControl>
                                <FormDescription>
                                    The type of machine learning model.
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="license"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>License</FormLabel>
                                <FormControl>
                                    <TaxonomySelector
                                        values={field.value ? [field.value] : []}
                                        onChange={(vals) => field.onChange(vals[0] ?? '')}
                                        taxonomy={convertTaxonomyToEntries(taxonomyLicenses || [])}
                                        maxValues={1}
                                    />
                                </FormControl>
                                <FormDescription>
                                    Select the license under which the model is released.
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="version"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Version</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. 1.0.0" {...field} />
                                </FormControl>
                                <FormDescription>
                                    The version of this model.
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="pid"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Permanent identifier</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. https://doi.org/10.1000/182" {...field} />
                                </FormControl>
                                <FormDescription>
                                    A permanent identifier for the model, such as a DOI.
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </FormSection>

                <FormSection title="Projects">
                    <FormField
                        control={form.control}
                        name="is_part_of"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Related projects</FormLabel>
                                <FormControl>
                                    <ProjectSelector
                                        value={field.value || []}
                                        onChange={(ids) => field.onChange(ids)}
                                    />
                                </FormControl>
                                <FormDescription>
                                    Select one or more projects this model is part of.
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </FormSection>

                <div>
                    <SubmitSection
                        isPending={props.isPending}
                        buttonText={props.buttonText}
                    />
                </div>

                <FormErrorDisplay form={form} />
            </form>
        </Form>
    )
}
