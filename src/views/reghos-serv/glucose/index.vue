<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="病人姓名" prop="patientName">
        <el-input
          v-model="queryParams.patientName"
          placeholder="请输入病人姓名"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['reghos-serv:glucose:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['reghos-serv:glucose:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['reghos-serv:glucose:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['reghos-serv:glucose:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="glucoseList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="血糖id" align="center" prop="bgId" v-if="true"/>
      <el-table-column label="病人姓名" align="center" prop="patientName" />
      <el-table-column label="挂号id" align="center" prop="registerId" />
      <el-table-column label="葡萄糖" align="center" prop="glu" />
      <el-table-column label="葡萄糖参考范围" align="center" prop="gluReference" />
      <el-table-column label="酸碱度" align="center" prop="ph" />
      <el-table-column label="酸碱度参考范围" align="center" prop="phReference" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['reghos-serv:glucose:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['reghos-serv:glucose:remove']"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改血糖结果对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <!-- <el-form-item label="病人id" prop="patientId">
          <el-input v-model="form.patientId" placeholder="请输入病人id" />
        </el-form-item> -->
        <el-form-item label="挂号id" prop="registerId">
          <el-select v-model="form.registerId" @change="registerName(form.registerId)" placeholder="选择挂号id" style="width: 100%;">
            <el-option
              v-for="register in registerList"
              :key="register.registerId"
              :label="register.registerId"
              :value="register.registerId"
            />
          </el-select>

        </el-form-item>
        <el-form-item label="病人姓名" prop="patientName">
          <el-input v-model="form.patientName" placeholder="请输入病人姓名" />

        </el-form-item>
        <el-form-item label="葡萄糖" prop="GLU">
          <el-input v-model="form.GLU" placeholder="请输入葡萄糖" />
        </el-form-item>
        <!-- <el-form-item label="葡萄糖参考范围" prop="gluReference">
          <el-input v-model="form.gluReference" placeholder="请输入葡萄糖参考范围" />
        </el-form-item> -->
        <el-form-item label="酸碱度" prop="PH">
          <el-input v-model="form.PH" placeholder="请输入酸碱度" />
        </el-form-item>
        <!-- <el-form-item label="酸碱度参考范围" prop="phReference">
          <el-input v-model="form.phReference" placeholder="请输入酸碱度参考范围" />
        </el-form-item> -->
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listGlucose, getGlucose, delGlucose, addGlucose, updateGlucose } from "@/api/reghos-serv/glucose";
import { listRegister, getRegister } from "@/api/reghos-serv/register";
export default {
  name: "Glucose",
  data() {
    return {
      // 按钮loading
      buttonLoading: false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 血糖结果表格数据
      glucoseList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        patientName: undefined,
      },
      registerList:[],
      // 表单参数
      form: {

        patientId:1
      },
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    registerName(registerId) {
        getRegister(registerId).then(response => {

        });
    },
    /** 查询血糖结果列表 */
    getList() {
      this.loading = true;
      listGlucose(this.queryParams).then(response => {
        this.glucoseList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        bgId: undefined,
        patientId: undefined,
        patientName: undefined,
        registerId: undefined,
        GLU: undefined,
        gluReference: undefined,
        PH: undefined,
        phReference: undefined,
        createBy: undefined,
        createTime: undefined,
        updateBy: undefined,
        updateTime: undefined,
        remark: undefined
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.bgId)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      listRegister().then(response => {
          this.registerList = response.rows;
      });
      this.open = true;
      this.title = "添加血糖结果";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.loading = true;
      this.reset();
      const bgId = row.bgId || this.ids
      getGlucose(bgId).then(response => {
        this.loading = false;
        this.form = response.data;
        this.open = true;
        this.title = "修改血糖结果";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.buttonLoading = true;
          if (this.form.bgId != null) {
            updateGlucose(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            }).finally(() => {
              this.buttonLoading = false;
            });
          } else {
            addGlucose(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            }).finally(() => {
              this.buttonLoading = false;
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const bgIds = row.bgId || this.ids;
      this.$modal.confirm('是否确认删除血糖结果编号为"' + bgIds + '"的数据项？').then(() => {
        this.loading = true;
        return delGlucose(bgIds);
      }).then(() => {
        this.loading = false;
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).finally(() => {
        this.loading = false;
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('reghos-serv/glucose/export', {
        ...this.queryParams
      }, `glucose_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
