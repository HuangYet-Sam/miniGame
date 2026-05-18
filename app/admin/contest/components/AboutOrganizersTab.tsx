'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, FileText, Building, Info, Star, Target, Lightbulb, Briefcase } from 'lucide-react';
import { AboutSection, defaultAboutSection } from '@/lib/interfaces/about-section';
import { OrganizersSection, defaultOrganizersSection } from '@/lib/interfaces/organizers-section';

interface AboutOrganizersTabProps {
  aboutSection: AboutSection;
  setAboutSection: React.Dispatch<React.SetStateAction<AboutSection>>;
  organizersSection: OrganizersSection;
  setOrganizersSection: React.Dispatch<React.SetStateAction<OrganizersSection>>;
}

export default function AboutOrganizersTab({
  aboutSection,
  setAboutSection,
  organizersSection,
  setOrganizersSection,
}: AboutOrganizersTabProps) {
  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center">
            <FileText className="h-6 w-6 mr-2 text-blue-600" />
            关于赛事
          </CardTitle>
          <CardDescription>
            配置赛事的详细介绍信息，包括赛事背景、目标和意义等。这些信息将在首页的关于赛事部分展示。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 基本信息 */}
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-3 flex items-center">
                  <Info className="h-4 w-4 mr-2" />
                  基本信息
                </h4>
                
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="aboutTitle" className="text-sm font-medium">主标题</Label>
                    <Input
                      id="aboutTitle"
                      value={aboutSection.title}
                      onChange={(e) => setAboutSection({...aboutSection, title: e.target.value})}
                      placeholder="例如：赛事背景"
                      className="mt-1"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="aboutSubtitle" className="text-sm font-medium">副标题</Label>
                    <Input
                      id="aboutSubtitle"
                      value={aboutSection.subtitle}
                      onChange={(e) => setAboutSection({...aboutSection, subtitle: e.target.value})}
                      placeholder="例如：广州华商学院 Mini Game 挑战赛"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
              
              {/* 赛事亮点 */}
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <h4 className="font-semibold text-purple-900 mb-3 flex items-center">
                  <Star className="h-4 w-4 mr-2" />
                  赛事亮点
                </h4>
                
                <div className="space-y-3">
                  {aboutSection.highlights?.map((highlight, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <div className="flex-1">
                        <Input
                          value={highlight}
                          onChange={(e) => {
                            const newHighlights = [...(aboutSection.highlights || [])];
                            newHighlights[index] = e.target.value;
                            setAboutSection({...aboutSection, highlights: newHighlights});
                          }}
                          placeholder={`亮点 ${index + 1}`}
                          className="text-sm"
                        />
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          const newHighlights = aboutSection.highlights?.filter((_, i) => i !== index) || [];
                          setAboutSection({...aboutSection, highlights: newHighlights});
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setAboutSection({
                        ...aboutSection,
                        highlights: [...(aboutSection.highlights || []), '']
                      });
                    }}
                    className="w-full"
                  >
                    <Plus className="h-3 w-3 mr-2" />
                    添加亮点
                  </Button>
                </div>
              </div>
            </div>
            
            {/* 详细描述 */}
            <div className="space-y-4">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h4 className="font-semibold text-green-900 mb-3 flex items-center">
                  <FileText className="h-4 w-4 mr-2" />
                  背景描述
                </h4>
                
                <Textarea
                  value={aboutSection.backgroundDescription}
                  onChange={(e) => setAboutSection({...aboutSection, backgroundDescription: e.target.value})}
                  placeholder="输入赛事的背景介绍，这将作为主要内容展示"
                  className="min-h-[120px] text-sm"
                />
              </div>
              
            </div>
          </div>
          
          {/* 目标和教学意义 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {/* 比赛目标 */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-blue-900 mb-3 flex items-center">
                <Target className="h-4 w-4 mr-2" />
                比赛目标
              </h4>
              
              <div className="space-y-3">
                {aboutSection.objectives?.map((objective, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <div className="flex-1">
                      <Textarea
                        value={objective}
                        onChange={(e) => {
                          const newObjectives = [...(aboutSection.objectives || [])];
                          newObjectives[index] = e.target.value;
                          setAboutSection({...aboutSection, objectives: newObjectives});
                        }}
                        placeholder={`目标 ${index + 1}`}
                        className="min-h-[60px] text-sm"
                      />
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        const newObjectives = aboutSection.objectives?.filter((_, i) => i !== index) || [];
                        setAboutSection({...aboutSection, objectives: newObjectives});
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setAboutSection({
                      ...aboutSection,
                      objectives: [...(aboutSection.objectives || []), '']
                    });
                  }}
                  className="w-full"
                >
                  <Plus className="h-3 w-3 mr-2" />
                  添加目标
                </Button>
              </div>
            </div>
            
            {/* 教学意义 */}
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <h4 className="font-semibold text-purple-900 mb-3 flex items-center">
                <Lightbulb className="h-4 w-4 mr-2" />
                教学意义
              </h4>
              
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium">意义项目</Label>
                  <div className="space-y-2 mt-2">
                    {aboutSection.educationalValues?.map((item, index) => (
                      <div key={index} className="flex items-start space-x-2">
                        <div className="flex-1">
                          <Input
                            value={item}
                            onChange={(e) => {
                              const newItems = [...(aboutSection.educationalValues || [])];
                              newItems[index] = e.target.value;
                              setAboutSection({
                                ...aboutSection,
                                educationalValues: newItems
                              });
                            }}
                            placeholder={`意义 ${index + 1}`}
                            className="text-sm"
                          />
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            const newItems = aboutSection.educationalValues?.filter((_, i) => i !== index) || [];
                            setAboutSection({
                              ...aboutSection,
                              educationalValues: newItems
                            });
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setAboutSection({
                          ...aboutSection,
                          educationalValues: [...(aboutSection.educationalValues || []), '']
                        });
                      }}
                      className="w-full"
                    >
                      <Plus className="h-3 w-3 mr-2" />
                      添加意义项目
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl flex items-center">
            <Building className="h-6 w-6 mr-2 text-green-600" />
            组织机构
          </CardTitle>
          <CardDescription>
            配置赛事的组织机构信息，包括主办方、承办方和协办方等。这些信息将在首页的组织机构部分展示。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            {/* 基本信息 */}
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h4 className="font-semibold text-green-900 mb-3 flex items-center">
                <Info className="h-4 w-4 mr-2" />
                基本信息
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="organizersTitle" className="text-sm font-medium">主标题</Label>
                  <Input
                    id="organizersTitle"
                    value={organizersSection.title}
                    onChange={(e) => setOrganizersSection({...organizersSection, title: e.target.value})}
                    placeholder="例如：组织机构"
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="organizersSubtitle" className="text-sm font-medium">副标题</Label>
                  <Input
                    id="organizersSubtitle"
                    value={organizersSection.subtitle}
                    onChange={(e) => setOrganizersSection({...organizersSection, subtitle: e.target.value})}
                    placeholder="例如：齐心协力，共创辉煌"
                    className="mt-1"
                  />
                </div>
              </div>
              
              <div className="mt-4">
                <Label htmlFor="organizersOrganizer" className="text-sm font-medium">主办单位</Label>
                <Input
                  id="organizersOrganizer"
                  value={organizersSection.organizer || ''}
                  onChange={(e) => {
                    setOrganizersSection({...organizersSection, organizer: e.target.value});
                  }}
                  placeholder="例如：广州华商学院"
                  className="mt-1"
                />
              </div>
            </div>
            
            {/* 承办单位 */}
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <h4 className="font-semibold text-orange-900 mb-3 flex items-center">
                <Briefcase className="h-4 w-4 mr-2" />
                承办单位
              </h4>
              
              <div className="space-y-3">
                {organizersSection.undertakers?.map((undertaker, index) => (
                  <div key={index} className="bg-card p-3 rounded border border-orange-200">
                    <div className="flex items-start space-x-2">
                      <div className="flex-1 space-y-2">
                        <Input
                          value={undertaker.name}
                          onChange={(e) => {
                            const newUndertakers = [...(organizersSection.undertakers || [])];
                            newUndertakers[index] = {...newUndertakers[index], name: e.target.value};
                            setOrganizersSection({...organizersSection, undertakers: newUndertakers});
                          }}
                          placeholder="承办单位名称"
                          className="text-sm"
                        />
                        <Input
                          value={undertaker.logo || ''}
                          onChange={(e) => {
                            const newUndertakers = [...(organizersSection.undertakers || [])];
                            newUndertakers[index] = {...newUndertakers[index], logo: e.target.value};
                            setOrganizersSection({...organizersSection, undertakers: newUndertakers});
                          }}
                          placeholder="Logo URL（可选）"
                          className="text-sm"
                        />
                        <Input
                          value={undertaker.icon}
                          onChange={(e) => {
                            const newUndertakers = [...(organizersSection.undertakers || [])];
                            newUndertakers[index] = {...newUndertakers[index], icon: e.target.value};
                            setOrganizersSection({...organizersSection, undertakers: newUndertakers});
                          }}
                          placeholder="图标名称（Lucide图标）"
                          className="text-sm"
                        />
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          const newUndertakers = organizersSection.undertakers?.filter((_, i) => i !== index) || [];
                          setOrganizersSection({...organizersSection, undertakers: newUndertakers});
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setOrganizersSection({
                      ...organizersSection,
                      undertakers: [...(organizersSection.undertakers || []), {name: '', logo: '', icon: 'Briefcase'}]
                    });
                  }}
                  className="w-full"
                >
                  <Plus className="h-3 w-3 mr-2" />
                  添加承办单位
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
